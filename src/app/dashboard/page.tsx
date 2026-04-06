'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useUser,
  useFirestore,
  useDoc,
  useCollection,
  useMemoFirebase,
  addDocumentNonBlocking,
  setDocumentNonBlocking,
} from '@/firebase';
import {
  doc,
  collection,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  Loader2,
  Sprout,
  Leaf,
  Droplet,
  Recycle,
  PlusCircle,
  BarChart,
  PieChartIcon,
  ListChecks,
  Star,
  Flame,
  BrainCircuit,
  Trophy,
  Bot,
  Sparkles,
  TrendingUp,
  Info,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  RefreshCcw,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, startOfDay, isYesterday, isToday } from 'date-fns';
import {
  Bar,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Legend,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  BarChart as RechartsBarChart,
} from 'recharts';
import type { EcoAction, UserProfile, EcoActionType } from '@/lib/types';
import { WithId } from '@/firebase/firestore/use-collection';
import { Skeleton } from '@/components/ui/skeleton';
import { useLearningProgress } from '@/hooks/use-learning-progress';

// --- Form & Data Schemas ---
const actionSchema = z.object({
  description: z.string().min(3, 'Description must be at least 3 characters.'),
  quantity: z.coerce.number().positive('Quantity must be a positive number.'),
  unit: z.string().min(1, 'Unit is required (e.g., trees, liters, kg).'),
  actionType: z.enum(['Planting', 'WaterSaving', 'WasteReduction'], {
    required_error: 'You need to select an action type.',
  }),
});

type ActionFormValues = z.infer<typeof actionSchema>;

// --- Constants ---
const actionTypeDetails: Record<
  EcoActionType,
  { icon: React.ElementType; unit: string; pointsPerUnit: number }
> = {
  Planting: { icon: Leaf, unit: 'trees', pointsPerUnit: 25 },
  WaterSaving: { icon: Droplet, unit: 'liters', pointsPerUnit: 1 },
  WasteReduction: { icon: Recycle, unit: 'kg', pointsPerUnit: 15 },
};

const CHART_COLORS = ['#8884d8', '#82ca9d', '#ffc658'];
const POINTS_PER_LEVEL = 100;
const NEXT_RANK_NAME = 'Eco Guardian';

// --- Main Page Component ---
export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile } = useDoc<UserProfile>(userDocRef);
  const { progress, getLastAccessedLesson, getAnalytics } = useLearningProgress();
  const lastLesson = getLastAccessedLesson();
  const lessonAnalytics = getAnalytics();

  const ecoActionsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'users', user.uid, 'ecoActions'),
            orderBy('loggedAt', 'desc'),
            limit(100)
          )
        : null,
    [firestore, user]
  );
  const { data: ecoActions, isLoading: isLoadingActions } =
    useCollection<EcoAction>(ecoActionsQuery);

  const { totalWaterSaved, totalTreesPlanted, totalWasteReduced } =
    useMemo(() => {
      if (!ecoActions)
        return {
          totalWaterSaved: 0,
          totalTreesPlanted: 0,
          totalWasteReduced: 0,
        };
      return ecoActions.reduce(
        (acc, action) => {
          if (action.actionType === 'WaterSaving') {
            acc.totalWaterSaved += action.quantity;
          } else if (action.actionType === 'Planting') {
            acc.totalTreesPlanted += action.quantity;
          } else if (action.actionType === 'WasteReduction') {
            acc.totalWasteReduced += action.quantity;
          }
          return acc;
        },
        { totalWaterSaved: 0, totalTreesPlanted: 0, totalWasteReduced: 0 }
      );
    }, [ecoActions]);

  if (isUserLoading || !userProfile) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  const currentStreak = userProfile.currentStreak || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <DashboardHeader
          username={userProfile.username}
          level={userProfile.level}
        />
        <div className="flex items-center gap-4">
          <Card className="px-4 py-3 flex items-center gap-3 bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 shadow-md">
            <div className="p-2 bg-orange-500/20 rounded-full">
              <Flame className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Current Streak</p>
              <p className="text-xl font-bold">{currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}</p>
            </div>
          </Card>
          <Card className="px-4 py-3 flex items-center gap-3 bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 shadow-md cursor-pointer hover:bg-white/50 dark:hover:bg-black/30 transition-colors" onClick={() => router.push(lastLesson ? lastLesson.url : '/learning')}>
            <div className="p-2 bg-blue-500/20 rounded-full">
              <BookOpen className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">{lastLesson ? 'Continue Learning' : 'Start Learning'}</p>
              <p className="text-sm font-bold text-blue-600 dark:text-blue-400">
                {lastLesson ? lastLesson.title : 'Explore Library'} <ArrowRight className="inline h-3 w-3 ml-1" />
              </p>
            </div>
          </Card>
        </div>
      </div>
      <RankProgress
        totalPoints={userProfile.totalEcoPoints}
        level={userProfile.level}
      />

      <section className="mt-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Info className="h-5 w-5 text-muted-foreground" />
            Live Impact Metrics
          </h2>
          <AddImpactDialog userProfile={userProfile} />
        </div>
        <ImpactMetrics
          userProfile={userProfile}
          totalWaterSaved={totalWaterSaved}
          totalTreesPlanted={totalTreesPlanted}
          totalWasteReduced={totalWasteReduced}
        />
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold mb-4">Impact Analysis</h2>
        <div className="grid gap-8 md:grid-cols-2">
          <WeeklyChart actions={ecoActions} />
          <ImpactChart actions={ecoActions} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <BookOpen className="h-5 w-5 text-muted-foreground" />
          Lesson Progress
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {lessonAnalytics.completed} / {lessonAnalytics.total} Completed ({lessonAnalytics.progressPercent}%)
          </span>
        </h2>
        <div className="mb-6">
          <Progress value={lessonAnalytics.progressPercent} className="h-2" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Object.entries(progress).map(([id, lesson]) => (
            <Card key={id} className="p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-2">
                 <h3 className="font-semibold line-clamp-2 pr-2">{lesson.title}</h3>
                 {lesson.status === 'completed' ? (
                   <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                 ) : (
                   <div className="h-2 w-2 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                 )}
               </div>
               <p className="text-sm text-muted-foreground mb-4 font-medium">
                 {lesson.status === 'completed' ? 'Completed' : 'In Progress'}
               </p>
               <Button variant="outline" size="sm" className="w-full mt-auto" onClick={() => router.push(lesson.url)}>
                 {lesson.status === 'completed' ? 'Review' : 'Continue'}
               </Button>
            </Card>
          ))}
          {Object.keys(progress).length === 0 && (
             <div className="col-span-full text-center py-12 bg-secondary/20 rounded-xl border border-dashed">
                <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">You haven't started any lessons yet.</p>
                <Button onClick={() => router.push('/learning')}>Explore Library</Button>
             </div>
          )}
        </div>
      </section>

      <section className="mt-12">
        <EcoTipsSection />
      </section>
    </div>
  );
}

// --- Page Sections & Components ---

const DashboardHeader = ({
  username,
  level,
}: {
  username: string;
  level: number;
}) => (
  <header>
    <h1 className="text-3xl md:text-4xl font-bold">Welcome, {username}!</h1>
    <p className="text-muted-foreground mt-1">
      You've reached <span className="font-semibold text-primary">Level {level}</span>. Keep going!
    </p>
  </header>
);

const RankProgress = ({
  totalPoints,
  level,
}: {
  totalPoints: number;
  level: number;
}) => {
  const pointsForNextLevel = level * POINTS_PER_LEVEL;
  const progress = Math.min((totalPoints / pointsForNextLevel) * 100, 100);

  return (
    <div className="mt-6">
      <div className="flex justify-between items-end mb-1">
        <p className="text-sm font-medium text-muted-foreground">
          NEXT RANK: {NEXT_RANK_NAME}
        </p>
        <p className="text-sm font-semibold">{Math.round(progress)}%</p>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
};

const ImpactMetrics = ({
  userProfile,
  totalWaterSaved,
  totalTreesPlanted,
  totalWasteReduced,
}: {
  userProfile: UserProfile;
  totalWaterSaved: number;
  totalTreesPlanted: number;
  totalWasteReduced: number;
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <MetricCard
      title="Total Impact"
      value={userProfile.totalEcoPoints.toLocaleString()}
      unit="Eco-Points"
      icon={Star}
      changeValue="+12%"
      changeColor="green"
    />
    <MetricCard
      title="Conserved"
      value={totalWaterSaved.toLocaleString()}
      unit="Water Saved (L)"
      icon={Droplet}
      changeValue="+50L"
      changeColor="green"
    />
    <MetricCard
      title="Reforested"
      value={totalTreesPlanted.toLocaleString()}
      unit="Trees Planted"
      icon={Leaf}
      changeValue="+2"
      changeColor="green"
    />
    <MetricCard
      title="Managed"
      value={totalWasteReduced.toLocaleString()}
      unit="Waste Diverted (kg)"
      icon={Recycle}
      changeValue="+5kg"
      changeColor="green"
    />
  </div>
);

const MetricCard = ({
  title,
  value,
  unit,
  icon: Icon,
  changeValue,
  changeColor,
}: {
  title: string;
  value: string;
  unit: string;
  icon: React.ElementType;
  changeValue: string;
  changeColor: 'green' | 'red';
}) => (
  <Card className="p-6 flex flex-col justify-between bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
    <div>
      <div className="flex justify-between items-start">
        <p className="text-sm font-medium text-muted-foreground uppercase">{title}</p>
        <div className="p-2 bg-primary/20 backdrop-blur-sm rounded-xl">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
      <p className="text-4xl font-bold mt-2 tracking-tight">{value}</p>
      <p className="text-sm text-foreground/70">{unit}</p>
    </div>
    <div className="mt-4 flex items-center gap-1 text-xs font-semibold" style={{ color: changeColor }}>
      <TrendingUp className="h-4 w-4" />
      <span>{changeValue}</span>
    </div>
  </Card>
);

const AddImpactDialog = ({ userProfile }: { userProfile: UserProfile }) => {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<ActionFormValues>({
    resolver: zodResolver(actionSchema),
    defaultValues: { description: '', quantity: undefined, unit: '', actionType: undefined },
  });

  const actionType = form.watch('actionType');

  useEffect(() => {
    if (actionType) {
      form.setValue('unit', actionTypeDetails[actionType].unit);
    }
  }, [actionType, form]);

  async function onSubmit(values: ActionFormValues) {
    if (!user || !userProfile) return;

    const pointsEarned = actionTypeDetails[values.actionType].pointsPerUnit * values.quantity;
    const today = format(new Date(), 'yyyy-MM-dd');
    let newStreak = userProfile.currentStreak || 0;

    if (userProfile.lastActionDate) {
      const lastDate = new Date(userProfile.lastActionDate);
      if (isYesterday(lastDate)) {
        newStreak++;
      } else if (!isToday(lastDate)) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const newAction: Omit<EcoAction, 'id'> = {
      userId: user.uid, ...values, pointsEarned, loggedAt: new Date().toISOString()
    };

    addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'ecoActions'), newAction);

    const newTotalPoints = userProfile.totalEcoPoints + pointsEarned;
    const newLevel = Math.floor(newTotalPoints / POINTS_PER_LEVEL) + 1;

    setDocumentNonBlocking(doc(firestore, 'users', user.uid), {
      totalEcoPoints: newTotalPoints,
      level: newLevel,
      currentStreak: newStreak,
      lastActionDate: today,
      lastLoginAt: new Date().toISOString(),
    }, { merge: true });

    toast({
      title: 'Action Logged!',
      description: `You've earned ${pointsEarned} eco-points. Keep it up!`,
    });
    form.reset();
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Impact
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log a New Action</DialogTitle>
          <DialogDescription>Record your environmental efforts to earn points.</DialogDescription>
        </DialogHeader>
        <ActionForm form={form} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  );
};

const ActionForm = ({
  form,
  onSubmit,
}: {
  form: UseFormReturn<ActionFormValues>;
  onSubmit: (values: ActionFormValues) => void;
}) => (
  <Form {...form}>
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormField control={form.control} name="actionType" render={({ field }) => (
        <FormItem>
          <FormLabel>Action Type</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger><SelectValue placeholder="Select a type" /></SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value="Planting">Planting</SelectItem>
              <SelectItem value="WaterSaving">Water Saving</SelectItem>
              <SelectItem value="WasteReduction">Waste Reduction</SelectItem>
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )} />
      <FormField control={form.control} name="description" render={({ field }) => (
        <FormItem>
          <FormLabel>Description</FormLabel>
          <FormControl>
            <Input placeholder="e.g., Planted a maple tree" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />
      <div className="grid grid-cols-2 gap-4">
        <FormField control={form.control} name="quantity" render={({ field }) => (
          <FormItem>
            <FormLabel>Quantity</FormLabel>
            <FormControl>
              <Input type="number" placeholder="e.g., 2" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="unit" render={({ field }) => (
          <FormItem>
            <FormLabel>Unit</FormLabel>
            <FormControl>
              <Input placeholder={actionTypeDetails[form.getValues('actionType')]?.unit || 'e.g., trees'} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />
      </div>
      <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <PlusCircle className="mr-2 h-4 w-4" />
        )}
        Log Action
      </Button>
    </form>
  </Form>
);

const ECO_TIPS = [
  "Save water while brushing your teeth by turning off the tap.",
  "Use reusable bags when grocery shopping.",
  "Switch to LED bulbs throughout your home.",
  "Compost your organic waste to reduce landfill footprint.",
  "Unplug electronics when they are not in use to save phantom energy.",
  "Opt for public transport or carpool twice a week.",
  "Reduce meat consumption for at least two days a week.",
  "Wash clothes in cold water to save heating energy.",
  "Bring a reusable water bottle to reduce single-use plastic."
];

const EcoTipsSection = () => {
  const [currentTip, setCurrentTip] = useState(0);

  const refreshTip = () => {
    setCurrentTip((prev) => (prev + 1) % ECO_TIPS.length);
  };

  return (
    <Card className="bg-green-500/10 border-green-500/20 shadow-md transition-all">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
         <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-yellow-500" /> Daily Eco Tip</CardTitle>
         <Button variant="ghost" size="icon" onClick={refreshTip} title="Next Tip" className="h-8 w-8 hover:bg-green-500/20">
           <RefreshCcw className="h-4 w-4" />
         </Button>
      </CardHeader>
      <CardContent>
         <p className="text-lg font-medium text-foreground py-2">{ECO_TIPS[currentTip]}</p>
      </CardContent>
    </Card>
  );
};

const WeeklyChart = ({ actions }: { actions: WithId<EcoAction>[] | null }) => {
  const weeklyChartData = useMemo(() => {
    if (!actions) return [];
    const last7Days = Array.from({ length: 7 }, (_, i) => startOfDay(subDays(new Date(), i))).reverse();
    return last7Days.map(day => {
      const dayStr = format(day, 'EEE');
      const points = actions
        .filter(action => format(new Date(action.loggedAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'))
        .reduce((sum, action) => sum + action.pointsEarned, 0);
      return { name: dayStr, points };
    });
  }, [actions]);

  return (
    <Card className="bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><BarChart className="h-5 w-5" /> Weekly Activity</CardTitle>
        <CardDescription>Eco-points earned in the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full">
        {actions && actions.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={weeklyChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <RechartsTooltip cursor={{ fill: 'hsl(var(--accent))' }} contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }} />
              <Bar dataKey="points" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </RechartsBarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">Log actions to see your weekly progress.</div>
        )}
      </CardContent>
    </Card>
  );
};

const ImpactChart = ({ actions }: { actions: WithId<EcoAction>[] | null }) => {
  const impactChartData = useMemo(() => {
    if (!actions) return [];
    const distribution = actions.reduce((acc, action) => {
      acc[action.actionType] = (acc[action.actionType] || 0) + action.pointsEarned;
      return acc;
    }, {} as Record<EcoActionType, number>);
    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  }, [actions]);

  return (
    <Card className="bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><PieChartIcon className="h-5 w-5" /> Impact Mix</CardTitle>
        <CardDescription>Breakdown of your eco-points by action type.</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full">
        {actions && actions.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie data={impactChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                return (
                  <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={14} fontWeight="bold">
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}>
                {impactChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }} />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">Your impact distribution will appear here.</div>
        )}
      </CardContent>
    </Card>
  );
};
