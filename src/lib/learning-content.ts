
export type Textbook = {
  topicSlug: string;
  subtopicSlug: string;
  category: 'Science' | 'Action' | 'Policy';
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  time: string;
  points: number;
  imageUrl: string;
  imageHint: string;
  content: string;
  topicName: string;
};

export const textbooks: Textbook[] = [
  {
    topicSlug: 'climate-change',
    subtopicSlug: 'introduction',
    category: 'Science',
    title: 'Introduction to Climate Change',
    description: 'Understand the science behind global warming and its specific impacts on the environment.',
    difficulty: 'Beginner',
    time: '45 mins',
    points: 150,
    imageUrl: 'https://picsum.photos/seed/climate/600/400',
    imageHint: 'misty lake',
    topicName: 'Climate Change',
    content: `## What is Climate Change?
Climate change refers to long-term shifts in temperatures and weather patterns. These shifts may be natural, such as through variations in the solar cycle. However, since the 1800s, human activities have been the main driver of climate change, primarily due to burning fossil fuels like coal, oil, and gas.
### The Greenhouse Effect
Burning fossil fuels generates greenhouse gas emissions that act like a blanket wrapped around the Earth, trapping the sun’s heat and raising temperatures. The main greenhouse gases (GHGs) that are causing climate change include carbon dioxide (CO2) and methane. These come from using gasoline for driving a car or coal for heating a building, for example. Clearing land and cutting down forests can also release carbon dioxide. Agriculture, oil and gas operations are major sources of methane emissions. Energy, industry, transport, buildings, agriculture and land use are among the main sectors causing greenhouse gas emissions.
### Global Warming vs. Climate Change
"Global warming" refers to the long-term warming of the planet. "Climate change" encompasses global warming, but refers to the broader range of changes that are happening to our planet. These include rising sea levels; shrinking mountain glaciers; accelerating ice melt in Greenland, Antarctica and the Arctic; and shifts in flower/plant blooming times.`,
  },
  {
    topicSlug: 'waste-management',
    subtopicSlug: 'introduction',
    category: 'Action',
    title: 'Waste Management 101',
    description: 'Learn effective waste segregation, composting, and the principles of circular economy.',
    difficulty: 'Beginner',
    time: '60 mins',
    points: 200,
    imageUrl: 'https://picsum.photos/seed/waste/600/400',
    imageHint: 'misty mountains',
    topicName: 'Waste Management',
    content: `## What is Waste Management?
Waste management is the collection, transportation, and disposal of garbage, sewage, and other waste products. It involves managing solid, liquid, and gaseous wastes. Proper waste management is crucial for protecting the environment, public health, and conserving natural resources.
### The Waste Hierarchy
The waste hierarchy is a concept that ranks waste management options according to what is best for the environment. The top priority is prevention, followed by reuse, recycling, recovery, and finally, disposal as a last resort. This hierarchy is often represented as an inverted pyramid, with "Reduce" at the top.
### Types of Waste
Waste can be categorized in several ways. A common distinction is between municipal solid waste (MSW), which is everyday trash from homes and businesses, and hazardous waste, which is waste that is dangerous or potentially harmful to our health or the environment. Other types include industrial waste, agricultural waste, and biomedical waste. Understanding the type of waste is the first step in managing it correctly.`,
  },
  {
    topicSlug: 'climate-change',
    subtopicSlug: 'causes',
    category: 'Science',
    title: 'Causes of Climate Change',
    description: 'Explore the primary human activities driving global warming and environmental shifts.',
    difficulty: 'Beginner',
    time: '30 mins',
    points: 120,
    imageUrl: 'https://picsum.photos/seed/causes/600/400',
    imageHint: 'factory smoke',
    topicName: 'Climate Change',
    content: `## Main Human Activities Causing Climate Change
The overwhelming scientific consensus is that human activities are the leading cause of the current climate change. These activities release greenhouse gases into the atmosphere, which trap heat and cause the planet to warm.
### Burning Fossil Fuels
The largest source of greenhouse gas emissions from human activities is from burning fossil fuels for electricity, heat, and transportation. Coal, oil, and natural gas are the primary fossil fuels. When burned, they release vast amounts of carbon dioxide (CO2) into the atmosphere. The industrial revolution in the 18th century marked the beginning of a massive increase in the burning of fossil fuels.
### Deforestation
Forests are crucial carbon sinks, meaning they absorb CO2 from the atmosphere. When forests are cleared for agriculture, development, or other reasons, this stored carbon is released. The loss of trees also means a reduced capacity for the planet to absorb future CO2 emissions. It is estimated that deforestation and other land-use changes contribute to about a quarter of global greenhouse gas emissions.
### Agriculture
Agricultural practices contribute to climate change in several ways. Livestock, particularly cattle, produce large amounts of methane, a potent greenhouse gas, during digestion. The use of nitrogen-based fertilizers releases nitrous oxide (N2O), another powerful greenhouse gas. Furthermore, the clearing of land for farming often involves deforestation.
### Industrial Processes
Many industrial processes emit greenhouse gases directly. For example, the production of cement, a key component of concrete, is a major source of CO2 emissions. The manufacturing of chemicals, iron, and steel also contributes significantly to industrial emissions.`,
  },
    {
    topicSlug: 'climate-change',
    subtopicSlug: 'effects',
    category: 'Science',
    title: 'Effects of Climate Change',
    description: 'Learn about the critical consequences of a warming world, from extreme weather to rising sea levels.',
    difficulty: 'Intermediate',
    time: '50 mins',
    points: 175,
    imageUrl: 'https://picsum.photos/seed/effects/600/400',
    imageHint: 'cracked earth',
    topicName: 'Climate Change',
    content: `## The Consequences of a Warming World
Climate change is having wide-ranging effects on the environment and society. These impacts are already being observed and are projected to become more severe in the coming decades.
### Rising Temperatures
The most direct effect of climate change is the increase in global average temperatures. This warming is not uniform across the globe, with some regions, like the Arctic, warming at a much faster rate. Heatwaves are becoming more frequent, longer, and more intense, posing significant risks to human health and agriculture.
### Extreme Weather Events
Climate change is increasing the frequency and intensity of extreme weather events. This includes more intense hurricanes and typhoons, heavier rainfall and flooding in some regions, and more severe droughts in others. Wildfires are also becoming more common and destructive due to hotter, drier conditions.
### Sea Level Rise
As the planet warms, two main factors contribute to sea level rise: the thermal expansion of seawater (water expands as it warms) and the melting of glaciers and ice sheets. Rising seas threaten coastal communities, infrastructure, and ecosystems with increased flooding, erosion, and saltwater intrusion into freshwater sources.
### Ocean Acidification
The oceans absorb a significant portion of the CO2 emitted into the atmosphere. When CO2 dissolves in seawater, it forms carbonic acid, leading to a decrease in the water's pH level—a process known as ocean acidification. This can have devastating effects on marine life, particularly organisms with calcium carbonate shells or skeletons, like corals, oysters, and clams.`,
  },
  {
    topicSlug: 'climate-change',
    subtopicSlug: 'solutions',
    category: 'Action',
    title: 'Solutions to Climate Change',
    description: 'Discover the strategies and actions we can take to mitigate and adapt to climate change.',
    difficulty: 'Intermediate',
    time: '60 mins',
    points: 250,
    imageUrl: 'https://picsum.photos/seed/solutions/600/400',
    imageHint: 'planting seedling',
    topicName: 'Climate Change',
    content: `## How We Can Combat Climate Change
Addressing climate change requires a two-pronged approach: mitigation, which focuses on reducing greenhouse gas emissions, and adaptation, which involves adjusting to the changes that are already underway.
### Mitigation: Reducing Emissions
1.  **Transition to Renewable Energy:** Shifting from fossil fuels to renewable energy sources like solar, wind, geothermal, and hydropower is the single most important step. This requires massive investment in new technologies and infrastructure.
2.  **Improve Energy Efficiency:** Using less energy to perform the same tasks can significantly reduce emissions. This includes everything from more efficient appliances and vehicles to better-insulated buildings.
3.  **Sustainable Transportation:** Encouraging public transportation, cycling, walking, and the adoption of electric vehicles can drastically cut emissions from the transport sector.
4.  **Reforestation and Afforestation:** Protecting existing forests (reforestation) and planting new ones (afforestation) helps to remove CO2 from the atmosphere.
5.  **Circular Economy:** Reducing consumption, reusing products, and recycling materials minimizes waste and the energy required to produce new goods.
### Adaptation: Preparing for Impacts
1.  **Protecting Coastlines:** Building sea walls, restoring mangroves and wetlands, and elevating infrastructure can help protect coastal communities from sea level rise.
2.  **Water Management:** Developing more efficient irrigation techniques, capturing and storing rainwater, and recycling wastewater can help communities cope with droughts.
3.  **Climate-Resilient Agriculture:** Planting crop varieties that are more tolerant of heat and drought, and diversifying crops can help ensure food security.
4.  **Early Warning Systems:** Improving forecasting for extreme weather events can help communities prepare and reduce loss of life and property.`,
  },
  {
    topicSlug: 'waste-management',
    subtopicSlug: 'solutions',
    category: 'Action',
    title: 'Waste Management Solutions',
    description: 'Dive into the 3 R\'s and other modern solutions for effective waste management.',
    difficulty: 'Beginner',
    time: '40 mins',
    points: 140,
    imageUrl: 'https://picsum.photos/seed/wm-solutions/600/400',
    imageHint: 'recycling bins',
    topicName: 'Waste Management',
    content: `## The 3 R's and Beyond
Effective waste management revolves around the principles of the "3 R's": Reduce, Reuse, and Recycle. These principles are key to shifting towards a more sustainable, circular economy.
### Reduce
The most effective way to manage waste is to not create it in the first place. This involves consuming less, choosing products with minimal packaging, and avoiding single-use items like plastic bags, straws, and water bottles. Businesses can also play a role by redesigning products to use fewer materials.
### Reuse
Before throwing something away, consider if it can be used again. Reusing items extends their life and keeps them out of the waste stream. Examples include using reusable shopping bags, coffee cups, and water bottles; repairing broken items instead of replacing them; and donating or selling items that are no longer needed.
### Recycle
Recycling is the process of collecting and processing materials that would otherwise be thrown away as trash and turning them into new products. Common recyclable materials include paper, cardboard, glass, aluminum, steel, and many types of plastic. Composting is a form of recycling for organic waste like food scraps and yard trimmings, turning them into a rich soil amendment.
### Waste-to-Energy
For non-recyclable waste, waste-to-energy (WTE) technologies can be a better option than landfilling. Incineration plants can burn waste to generate electricity, although this must be done with strict pollution controls to prevent the release of harmful emissions.
### Sanitary Landfills
For waste that cannot be prevented, reused, recycled, or recovered, disposal in a sanitary landfill is the last resort. Unlike open dumps, modern sanitary landfills are engineered facilities designed to contain waste and prevent it from polluting the surrounding environment. They include liners to prevent leachate from contaminating groundwater and systems to collect methane gas, which can be used to generate energy.`,
  },
  {
    topicSlug: 'renewable-energy',
    subtopicSlug: 'introduction',
    category: 'Science',
    title: 'Introduction to Renewable Energy',
    description: 'Learn how different renewable energy technologies operate and their roles in society.',
    difficulty: 'Intermediate',
    time: '45 mins',
    points: 175,
    imageUrl: 'https://picsum.photos/seed/renewables/600/400',
    imageHint: 'wind turbines',
    topicName: 'Renewable Energy',
    content: `## What is Renewable Energy?
Renewable energy comes from natural sources that constantly replenish themselves, such as the sun, wind, or water. Unlike fossil fuels, which will eventually run out, renewable resources provide virtually inexhaustible energy.
### Solar Energy
Solar technology harvests energy from the sun using photovoltaic (PV) panels, concentrating solar power (CSP) systems, and directly using the sun's heat. It's becoming increasingly efficient and cheap, revolutionizing homes and grids.
### Wind Power
Wind turbines convert the kinetic energy of wind into mechanical power, which a generator then turns into electricity. Offshore wind farms can harness the higher, more consistent wind speeds over the ocean.
### Geothermal and Hydropower
Geothermal extracts natural heat from within the Earth’s crust, providing continuous power. Hydropower relies on the flow of water—usually from a dam or run-of-river system—to spin turbines, offering a strong baseload energy supply.`,
  },
  {
    topicSlug: 'biodiversity',
    subtopicSlug: 'importance',
    category: 'Science',
    title: 'The Backbone of Ecosystems',
    description: 'Explore the intricacies of biodiversity and why species conservation is critical.',
    difficulty: 'Advanced',
    time: '50 mins',
    points: 200,
    imageUrl: 'https://picsum.photos/seed/biodiversity/600/400',
    imageHint: 'coral reef',
    topicName: 'Biodiversity',
    content: `## The Web of Life
Biodiversity (biological diversity) refers to the incredible variety of life on Earth. It encompasses all species of plants, animals, fungi, and micro-organisms, their genetic material, and the complex ecosystems they form.
### Why We Need It
Biodiversity is essential for the processes that support all life on Earth, including humans. Healthy ecosystems clean our water, purify our air, maintain our soil, regulate the climate, recycle nutrients, and provide us with food. They provide raw materials and resources for medicines and other purposes. Look at a coral reef: it supports thousands of species and acts as an ocean nursery.
### Threats to Biodiversity
Currently, the major threats include habitat loss and fragmentation (primarily from agricultural expansion), pollution, climate change, overexploitation of resources, and the introduction of invasive species. The current rate of extinction is estimated to be ten to a hundred times higher than the natural background rate.
### Conservation Action
Conservation efforts range from establishing protected marine and terrestrial areas to breeding programs for endangered species, public policy initiatives, and community-level conservation practices.`
  },
  {
    topicSlug: 'ocean-acidification',
    subtopicSlug: 'chemistry-and-impact',
    category: 'Science',
    title: 'Ocean Acidification: The Other CO₂ Problem',
    description: 'Explore how rising carbon dioxide levels are fundamentally altering the chemistry of our oceans and devastating marine life.',
    difficulty: 'Intermediate',
    time: '50 mins',
    points: 200,
    imageUrl: 'https://picsum.photos/seed/ocean/600/400',
    imageHint: 'coral reef underwater',
    topicName: 'Ocean Acidification',
    content: `## What is Ocean Acidification?
Ocean acidification is often called "the other CO₂ problem." While most attention goes to climate change, the world's oceans silently absorb roughly **30% of all CO₂ emitted by human activity**. When CO₂ dissolves in seawater, it undergoes a chemical reaction forming carbonic acid (H₂CO₃), which releases hydrogen ions — making the water more acidic.

Since the Industrial Revolution, ocean pH has dropped from 8.2 to about 8.1. While that may sound small, pH is a logarithmic scale — this translates to roughly a **26% increase in acidity**.

### The Chemistry
CO₂ + H₂O → H₂CO₃ (carbonic acid) → H⁺ + HCO₃⁻

The released hydrogen ions react with carbonate ions (CO₃²⁻), converting them into bicarbonate. This critically reduces the availability of carbonate ions — the very building blocks that marine organisms use to construct calcium carbonate shells and skeletons.

### Who's at Risk?
**Calcifying organisms** are hit hardest:
- **Oysters, Clams, and Mussels**: Their shells become thinner and more brittle. Studies show oyster larvae survival drops dramatically in more acidic water.
- **Corals**: Reefs grow more slowly, become more fragile, and struggle to recover from bleaching events. As reefs degrade, coastal communities lose their primary natural storm barrier.
- **Pteropods (Sea Butterflies)**: These tiny free-swimming snails form a critical base of the polar food web. In lab conditions mimicking projected 2100 acidity, their shells dissolved within 45 days.
- **Fish Behavior**: Research shows some fish species in acidified waters lose their sense of smell, impairing their ability to detect predators and navigate.

### The Cascading Effect
Because many calcifying organisms — especially microscopic plankton — form the **foundation of marine food webs**, their decline triggers a domino effect. Fish stocks collapse, which affects seabirds, marine mammals, and ultimately global fisheries that feed over **3.3 billion people**.

### Solutions
1. **Reduce CO₂ Globally**: Transitioning to renewable energy is the most effective long-term solution.
2. **Restore Coastal Ecosystems**: Mangrove forests, seagrass beds, and kelp forests absorb CO₂ locally and act as refuges.
3. **Reduce Local Pollutants**: Nutrient runoff from fertilizers accelerates local acidification. Buffer zones near waterways help.
4. **Policy & Monitoring**: Support carbon pricing, international ocean protection agreements, and funding for ocean chemistry monitoring networks.`
  },
  {
    topicSlug: 'circular-economy',
    subtopicSlug: 'principles-and-practice',
    category: 'Policy',
    title: 'The Circular Economy: Designing Out Waste',
    description: 'Understand the radical shift from a linear "take-make-dispose" economy to a regenerative circular model that keeps resources in use.',
    difficulty: 'Intermediate',
    time: '55 mins',
    points: 220,
    imageUrl: 'https://picsum.photos/seed/circular/600/400',
    imageHint: 'recycling arrows loop',
    topicName: 'Circular Economy',
    content: `## The Linear vs. The Circular
Our current global economy is fundamentally **linear**: we take raw materials from the earth, make products from them, use those products, and then throw them away. This "take-make-dispose" model is inherently wasteful and unsustainable on a planet with finite resources.

The **Circular Economy** challenges this at its core. It's an economic model that is **restorative and regenerative by design**, aiming to keep products, components, and materials at their highest use and value, always. Waste is not the end — it's a design flaw.

### The Three Core Principles

**1. Eliminate Waste & Pollution**
The circular economy treats waste as a symptom of bad design. By thoughtfully designing products from the start — choosing non-toxic, recyclable, or biodegradable materials — waste can be prevented before it's created.
- Example: **Sheedo** makes paper embedded with wildflower seeds. After use, you plant it. Zero waste.

**2. Circulate Products & Materials at Their Highest Value**
Keep things in use for as long as possible. The hierarchy of preferred actions: Reuse → Repair → Refurbish → Remanufacture → Recycle. Recycling is the *last* resort, not the first.
- **Product-as-a-Service (PaaS)**: Companies like **Philips** sell "light as a service" rather than bulbs. They retain ownership, incentivizing them to build highly durable, energy-efficient products.
- **Industrial Symbiosis**: At the **Port of Antwerp-Bruges**, companies share waste streams. One factory's chemical byproduct becomes another's raw material — nothing exits the system.

**3. Regenerate Nature**
A circular economy doesn't just aim to reduce damage — it actively works to improve natural systems. This means returning nutrients to the soil, supporting natural cycles, and restoring depleted ecosystems.
- Example: **Adidas** works with Parley for the Oceans to turn recovered ocean plastic into high-performance sportswear.

### Why It Matters Economically
- The global economy currently uses **only 7.2% of materials in a circular way**.
- Transitioning to a circular economy could generate **$4.5 trillion in economic value** by 2030 according to the Ellen MacArthur Foundation.
- It creates **local repair and remanufacturing jobs** that cannot be offshored.

### Business Models That Work
| Model | Description | Example |
|---|---|---|
| Leasing | Rent the function, not the product | Rolls-Royce Power by the Hour |
| Take-back | Recover products at end of life | IKEA buy-back furniture |
| Sharing | Share assets to maximize utilization | Tool libraries, shared mobility |
| Refurbishing | Restore old products to "as new" condition | Apple Certified Refurbished |`
  },
  {
    topicSlug: 'sustainable-agriculture',
    subtopicSlug: 'modern-techniques',
    category: 'Action',
    title: 'Sustainable Agriculture & Green Infrastructure',
    description: 'Discover how modern farming and urban planning techniques can produce more food, use less water, and restore ecological health simultaneously.',
    difficulty: 'Advanced',
    time: '60 mins',
    points: 250,
    imageUrl: 'https://picsum.photos/seed/agriculture/600/400',
    imageHint: 'green terraced fields',
    topicName: 'Sustainable Agriculture',
    content: `## Feeding 10 Billion Sustainably
By 2050, the world will need to feed nearly 10 billion people. Conventional industrial agriculture — while enormously productive — carries a massive environmental cost: it accounts for **70% of global freshwater use**, **30-40% of global greenhouse gas emissions**, and is the single largest driver of habitat loss. The question is: can we feed the world without destroying it?

### Sustainable Farming Techniques

**1. Agroforestry**
Integrating trees with crops and livestock on the same piece of land. Trees provide shade (reducing water evaporation), fix nitrogen, provide fruit/timber income, and create habitat for beneficial insects and birds. Studies show agroforestry systems can increase yields by up to 40% compared to monocultures on degraded land.

**2. No-Till / Conservation Tillage**
Conventional plowing destroys soil structure, releases stored CO₂, and kills beneficial fungi networks (mycorrhizal networks). No-till farming drills seeds directly into the soil, preserving its structure. This reduces erosion, retains moisture, sequesters carbon, and can reduce fuel costs by up to 60%.

**3. Integrated Pest Management (IPM)**
Instead of blanketing fields with pesticides, IPM uses a combination of natural predators, crop rotation, resistant varieties, and careful monitoring to manage pests. Chemical pesticides are the last resort, used only when economically justified. This protects pollinators and reduces chemical runoff.

**4. Drip Irrigation**
Delivering water directly to plant roots rather than flooding entire fields reduces water use by **30-70%** compared to flood irrigation. Sensors can optimize watering schedules based on real-time soil moisture data.

**5. Vertical Farming**
Growing crops in stacked, climate-controlled indoor environments. Can produce up to **100x more food per square foot** than conventional farming, uses **95% less water**, and can operate year-round anywhere in the world. Currently energy-intensive, but solar-powered vertical farms are becoming viable.

### Green Building Infrastructure
Buildings account for **40% of global energy consumption**. Green building standards like LEED (Leadership in Energy and Environmental Design) and BREEAM set frameworks for designing buildings that:
- Maximize natural light and ventilation (reducing HVAC needs)
- Use reclaimed or sustainably sourced materials
- Collect rainwater for non-potable uses (flushing, irrigation)
- Include green roofs and walls that insulate, reduce stormwater runoff, and provide urban biodiversity habitat
- Generate their own energy via integrated solar panels or small wind systems

### Urban Ecosystem Services
When cities plan green infrastructure — parks, bioswales, wetlands, tree canopies — they get measurable returns:
- Every **$1 invested in urban parks** generates **$3-5 in public health and economic benefits**
- Street trees reduce urban heat island effect by up to **5°C** locally
- Constructed wetlands can remove up to **90% of certain pollutants** from urban runoff before they reach rivers`
  },
];
