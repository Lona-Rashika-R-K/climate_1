'use client';
import { useParams } from 'next/navigation';
import { useMemo, useState, useEffect } from 'react';
import { textbooks } from '@/lib/learning-content';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { LearningQuiz } from '@/components/learning-quiz';
import { Button } from '@/components/ui/button';
import { Loader2, PlusCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateLearningContent } from '@/ai/flows/generate-learning-content';
import { useLearningProgress } from '@/hooks/use-learning-progress';

function parseContent(content: string) {
  return content.split('\n').map((paragraph, index) => {
    if (paragraph.startsWith('### ')) {
      return (
        <h3 key={index} className="text-xl font-semibold mt-6 mb-2">
          {paragraph.substring(4)}
        </h3>
      );
    }
    if (paragraph.startsWith('## ')) {
      return (
        <h2 key={index} className="text-2xl font-bold mt-8 mb-4 border-b pb-2">
          {paragraph.substring(3)}
        </h2>
      );
    }
    if (paragraph.trim() === '') {
      return null;
    }
    return (
      <p key={index} className="text-muted-foreground leading-relaxed mb-4">
        {paragraph}
      </p>
    );
  });
}

export default function SubtopicPage() {
  const params = useParams();
  const { toast } = useToast();
  const { topic: topicSlug, subtopic: subtopicSlug } = params;

  const textbookData = useMemo(() => {
    if (typeof topicSlug !== 'string' || typeof subtopicSlug !== 'string') {
      return null;
    }
    const textbook = textbooks.find(
      (t) => t.topicSlug === topicSlug && t.subtopicSlug === subtopicSlug
    );
    if (!textbook) return null;
    return textbook;
  }, [topicSlug, subtopicSlug]);

  const [pageContent, setPageContent] = useState(textbookData?.content || '');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { markLesson, getStatus } = useLearningProgress();
  const subtopicId = `${topicSlug}-${subtopicSlug}`;
  const status = getStatus(subtopicId);

  useEffect(() => {
    if (textbookData) {
      if (status !== 'completed') {
        markLesson(
          subtopicId, 
          'in-progress', 
          textbookData.title, 
          `/learning/${topicSlug}/${subtopicSlug}`
        );
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textbookData]);

  useEffect(() => {
    setPageContent(textbookData?.content || '');
  }, [textbookData]);

  if (!textbookData) {
    return (
      <div className="text-center">
        <PageHeader
          title="Not Found"
          subtitle="The requested learning material could not be found."
        />
      </div>
    );
  }

  const { title, topicName } = textbookData;

  const handleGenerateMore = async () => {
    setIsLoadingMore(true);
    try {
      const response = await generateLearningContent({
        topic: topicName,
        existingContent: pageContent,
      });
      setPageContent(
        (prevContent) => prevContent + '\n\n' + response.newContent
      );
    } catch (error) {
      console.error('Failed to generate more content:', error);
      toast({
        title: 'Error',
        description: 'Could not generate more content. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="text-center mb-12">
        <p className="text-primary font-semibold mb-2">{topicName}</p>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          {title}
        </h1>
      </header>

      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Reading Material</CardTitle>
        </CardHeader>
        <CardContent className="prose dark:prose-invert max-w-none">
          {parseContent(pageContent)}
        </CardContent>
        <CardFooter className="flex flex-col gap-4 border-t pt-6 mt-6">
          <Button onClick={handleGenerateMore} disabled={isLoadingMore} className="w-full sm:w-auto">
            {isLoadingMore ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <PlusCircle className="mr-2 h-4 w-4" />
            )}
            Generate Next Section
          </Button>
          
          <Button 
            variant={status === 'completed' ? 'secondary' : 'default'}
            className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white"
            onClick={() => {
              markLesson(
                subtopicId, 
                'completed', 
                title, 
                `/learning/${topicSlug}/${subtopicSlug}`
              );
              toast({
                title: 'Lesson Completed!',
                description: 'Great job completing this lesson.',
              });
            }}
            disabled={status === 'completed'}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            {status === 'completed' ? 'Completed' : 'Mark as Completed'}
          </Button>
        </CardFooter>
      </Card>

      <LearningQuiz
        topicName={topicName}
        subtopicName={title}
        subtopicId={`${topicSlug}-${subtopicSlug}`}
        content={pageContent}
      />
    </div>
  );
}
