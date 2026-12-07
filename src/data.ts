// Every string, price and piece of seed data on the site lives here.
// The Worker imports the catalogue too, so prices it charges always match
// what the pages show.

export const SITE = {
  name: 'Artora',
  tagline: 'Original paintings and limited-edition prints, curated for considered spaces.',
  email: 'studio@artora.gallery',
  phone: '+1 (212) 555 0184',
  address: '412 Mercer Street, New York, NY 10012',
  hours: 'Tue–Sat, 10:00–18:00',
  currency: 'USD',
  founded: 2019,
}

// ---------------------------------------------------------------------------
// Collections (the categories a work can belong to)

/** Collection ids are free-form so the studio can add collections from the dashboard. */
export type CollectionId = string

export type Collection = {
  id: CollectionId
  name: string
  short: string
  blurb: string
  description: string
  image: string
}

export const COLLECTIONS: Collection[] = [
  {
    id: 'abstract',
    name: 'Abstract Art',
    short: 'Abstract',
    blurb: 'Gesture, colour and quiet emotion.',
    description:
      'Layered pigment and open gesture. These works are led by colour and feeling rather than subject, and they bring warmth and movement to a room.',
    image: '/images/art/warm-silence.jpg',
  },
  {
    id: 'modern',
    name: 'Modern Art',
    short: 'Modern',
    blurb: 'Composed, confident, contemporary.',
    description:
      'Considered forms and restrained colour fields from artists working at the edge of abstraction today.',
    image: '/images/art/golden-hour-study.jpg',
  },
  {
    id: 'landscape',
    name: 'Landscape Paintings',
    short: 'Landscape',
    blurb: 'Light, weather and wide horizons.',
    description:
      'Coastlines, valleys and the hour before dusk, held in paint. Landscapes that give a room distance and calm.',
    image: '/images/art/coastal-light.jpg',
  },
  {
    id: 'nature',
    name: 'Nature & Floral',
    short: 'Nature & Floral',
    blurb: 'Botanical studies and garden still lifes.',
    description:
      'Peonies, olive branches and the rhythm of the garden, painted from life in oil and gouache.',
    image: '/images/art/wild-peonies.jpg',
  },
  {
    id: 'minimalist',
    name: 'Minimalist Art',
    short: 'Minimalist',
    blurb: 'Space, surface and a single line.',
    description:
      'Quiet surfaces in plaster, gesso and gold leaf. Works that let a room breathe.',
    image: '/images/art/still-morning.jpg',
  },
  {
    id: 'traditional',
    name: 'Traditional Art',
    short: 'Traditional',
    blurb: 'Time-honoured subjects, beautifully made.',
    description:
      'Still life, botanical studies and figurative painting in the classical tradition, made with contemporary sensitivity.',
    image: '/images/art/olive-branch.jpg',
  },
  {
    id: 'portrait',
    name: 'Portrait Art',
    short: 'Portrait',
    blurb: 'Presence, gaze and human warmth.',
    description:
      'Figurative works that hold a room. Portraits and intimate studies in oil on linen.',
    image: '/images/art/quiet-figure.jpg',
  },
  {
    id: 'canvas',
    name: 'Canvas Paintings',
    short: 'Canvas',
    blurb: 'Original canvas, ready to hang.',
    description:
      'Original works on stretched linen and cotton canvas — the pieces at the heart of the gallery.',
    image: '/images/art/ivory-field.jpg',
  },
]

export const findCollection = (id: string) => COLLECTIONS.find((c) => c.id === id)

// ---------------------------------------------------------------------------
// Artists

export type Artist = {
  slug: string
  name: string
  style: string
  based: string
  born: number
  bio: string
  statement: string
  disciplines: string[]
  /** Two tones used for the editorial portrait illustration. */
  portrait: [string, string]
}

export const ARTISTS: Artist[] = [
  {
    slug: 'elara-voss',
    name: 'Elara Voss',
    style: 'Abstract expressionism',
    based: 'Lisbon, Portugal',
    born: 1986,
    bio: 'Elara works in oil and cold wax, building and scraping back surfaces until the colour holds light. Her paintings are held in private collections across Europe and North America.',
    statement:
      'I am not painting a thing. I am painting the feeling of standing in a warm room at the end of the day — the light, the quiet, the dust in the air.',
    disciplines: ['Oil', 'Cold wax', 'Large-scale canvas'],
    portrait: ['#E9DCC6', '#B08A4A'],
  },
  {
    slug: 'mira-adeyemi',
    name: 'Mira Adeyemi',
    style: 'Minimalism',
    based: 'London, United Kingdom',
    born: 1991,
    bio: 'Mira trained as an architect before turning to painting. Her plaster and gesso surfaces are made slowly, in layers, with a single line often left as the only mark.',
    statement:
      'A wall does not need to shout. I want a painting that you notice on the first day and still love on the thousandth.',
    disciplines: ['Plaster', 'Gesso', 'Gold leaf'],
    portrait: ['#E7E0D2', '#8E826D'],
  },
  {
    slug: 'julien-marchetti',
    name: 'Julien Marchetti',
    style: 'Atmospheric landscape',
    based: 'Aix-en-Provence, France',
    born: 1978,
    bio: 'Julien paints the coast and the valleys of southern France from memory and from walks, working wet into wet to keep the weather in the paint.',
    statement:
      'A landscape is never still. I paint the moment the mist lifts, when the whole valley seems to take a breath.',
    disciplines: ['Oil on canvas', 'Plein air', 'Coastal studies'],
    portrait: ['#DDE3DC', '#5F6F63'],
  },
  {
    slug: 'sofia-lindqvist',
    name: 'Sofia Lindqvist',
    style: 'Floral & botanical',
    based: 'Stockholm, Sweden',
    born: 1983,
    bio: 'Sofia paints garden flowers and branches from life in her studio in Södermalm, using oil for large canvases and gouache for intimate botanical studies.',
    statement:
      'Flowers are a way of measuring time. A peony is perfect for about four days, and then it is something else entirely — I try to paint both.',
    disciplines: ['Oil', 'Gouache', 'Still life'],
    portrait: ['#F0E2DE', '#A9716A'],
  },
  {
    slug: 'adrian-cole',
    name: 'Adrian Cole',
    style: 'Contemporary figurative',
    based: 'New York, United States',
    born: 1974,
    bio: 'Adrian studied at the New York Academy of Art and paints quiet, intimate figurative works in oil on linen. He works from life in long, silent sittings.',
    statement:
      'A portrait is not a likeness. It is the record of an hour spent looking carefully at another person.',
    disciplines: ['Oil on linen', 'Portraiture', 'Life drawing'],
    portrait: ['#E3D8CE', '#6C5A4B'],
  },
]

export const findArtist = (slug: string) => ARTISTS.find((a) => a.slug === slug)

// ---------------------------------------------------------------------------
// Paintings

export type CollectionRef = CollectionId
export type Orientation = 'Portrait' | 'Landscape' | 'Square'
export type Size = 'Small' | 'Medium' | 'Large' | 'Oversized'
export type Availability = 'In stock' | 'Made to order' | 'Sold out'
export type Edition = 'Original' | 'Print'
export type ColorFamily = 'Neutral' | 'Gold' | 'Green' | 'Blue' | 'Earth' | 'Black & white'

export type Artwork = {
  slug: string
  title: string
  artist: string
  year: number
  price: number
  printPrice: number
  collection: CollectionId
  collections: CollectionId[]
  style: string
  medium: string
  materials: string
  dimensions: string
  size: Size
  orientation: Orientation
  colors: ColorFamily[]
  palette: string[]
  description: string
  story: string
  details: string[]
  image: string
  imageAlt: string
  rating: number
  reviewCount: number
  availability: Availability
  printStock: number
  editionSize: number
  bestseller?: boolean
  newArrival?: boolean
  limited?: boolean
  exclusive?: boolean
  featured?: boolean
}

export const ARTWORKS: Artwork[] = [
  {
    slug: 'warm-silence',
    title: 'Warm Silence',
    artist: 'elara-voss',
    year: 2025,
    price: 4800,
    printPrice: 220,
    collection: 'abstract',
    collections: ['abstract', 'modern', 'canvas'],
    style: 'Abstract expressionism',
    medium: 'Oil and cold wax on canvas',
    materials: 'Oil, cold wax, pigment on stretched cotton canvas',
    dimensions: '36 × 48 in',
    size: 'Large',
    orientation: 'Portrait',
    colors: ['Neutral', 'Gold'],
    palette: ['#EFE6D5', '#D8C3A0', '#B08A4A', '#F7F3EA'],
    description:
      'A large, luminous abstract in ivory, sand and soft gold. Built in many thin layers and scraped back, the surface shifts with the light through the day.',
    story:
      'Painted over eleven weeks in Elara’s Lisbon studio, Warm Silence began as a study of late afternoon light on a plaster wall. The final surface holds more than forty layers of oil and cold wax.',
    details: ['One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included', 'Ready to hang'],
    image: '/images/art/warm-silence.jpg',
    imageAlt: 'Warm ivory and gold abstract painting with layered impasto texture',
    rating: 5,
    reviewCount: 24,
    availability: 'In stock',
    printStock: 40,
    editionSize: 50,
    bestseller: true,
    newArrival: true,
    featured: true,
  },
  {
    slug: 'golden-hour-study',
    title: 'Golden Hour Study',
    artist: 'elara-voss',
    year: 2026,
    price: 3200,
    printPrice: 180,
    collection: 'modern',
    collections: ['modern', 'abstract', 'canvas'],
    style: 'Colour field',
    medium: 'Acrylic and pigment on linen',
    materials: 'Acrylic, marble dust and pigment on Belgian linen',
    dimensions: '40 × 30 in',
    size: 'Medium',
    orientation: 'Landscape',
    colors: ['Gold', 'Earth'],
    palette: ['#D9A15B', '#B4673A', '#EFDDBF', '#8E5A32'],
    description:
      'A warm colour field in ochre, burnt sienna and pale gold. Horizontal bands of pigment give the painting the calm of a horizon at dusk.',
    story:
      'A companion to Warm Silence, this study was made in a single season of warm evenings. The marble dust in the paint gives the surface a soft, chalky light.',
    details: ['One-of-one original', 'Signed on the reverse', 'Certificate of authenticity included', 'Framing available'],
    image: '/images/art/golden-hour-study.jpg',
    imageAlt: 'Warm ochre and burnt sienna colour field painting',
    rating: 4.9,
    reviewCount: 18,
    availability: 'In stock',
    printStock: 60,
    editionSize: 75,
    newArrival: true,
    featured: true,
  },
  {
    slug: 'still-morning',
    title: 'Still Morning',
    artist: 'mira-adeyemi',
    year: 2025,
    price: 2600,
    printPrice: 160,
    collection: 'minimalist',
    collections: ['minimalist', 'modern'],
    style: 'Minimalism',
    medium: 'Gesso and charcoal on linen',
    materials: 'Gesso, plaster and charcoal on stretched linen',
    dimensions: '30 × 40 in',
    size: 'Medium',
    orientation: 'Portrait',
    colors: ['Neutral', 'Black & white'],
    palette: ['#F6F1E7', '#E4D9C7', '#3A362E', '#FBF8F2'],
    description:
      'An off-white plaster surface crossed by one deliberate charcoal line. Quiet, precise and endlessly re-readable.',
    story:
      'Mira builds each surface over several weeks, sanding between layers. The single line is drawn in one breath, at the very end, and cannot be corrected.',
    details: ['One-of-one original', 'Signed on the reverse', 'Certificate of authenticity included', 'Float frame recommended'],
    image: '/images/art/still-morning.jpg',
    imageAlt: 'Minimalist off-white painting with a single fine charcoal line',
    rating: 4.8,
    reviewCount: 31,
    availability: 'In stock',
    printStock: 80,
    editionSize: 100,
    bestseller: true,
    featured: true,
  },
  {
    slug: 'ivory-field',
    title: 'Ivory Field',
    artist: 'mira-adeyemi',
    year: 2026,
    price: 1850,
    printPrice: 140,
    collection: 'canvas',
    collections: ['canvas', 'minimalist', 'abstract', 'modern'],
    style: 'Textural minimalism',
    medium: 'Plaster and gold leaf on canvas',
    materials: 'Plaster, gesso and 23-carat gold leaf on canvas',
    dimensions: '24 × 24 in',
    size: 'Small',
    orientation: 'Square',
    colors: ['Neutral', 'Gold'],
    palette: ['#F1E9DA', '#DCCBB2', '#C3A165', '#FAF6EE'],
    description:
      'A small, deeply textured square in ivory plaster with a whisper of gold leaf along the upper edge. Made to be lived with closely.',
    story:
      'The gold leaf was applied last, in a thin broken line that catches the light only from certain angles. Mira describes it as “a painting that keeps a small secret”.',
    details: ['One-of-one original', 'Signed on the reverse', 'Certificate of authenticity included', 'Ready to hang'],
    image: '/images/art/ivory-field.jpg',
    imageAlt: 'Textured ivory plaster square painting with subtle gold leaf',
    rating: 4.9,
    reviewCount: 14,
    availability: 'In stock',
    printStock: 45,
    editionSize: 50,
    bestseller: true,
  },
  {
    slug: 'coastal-light',
    title: 'Coastal Light',
    artist: 'julien-marchetti',
    year: 2025,
    price: 3900,
    printPrice: 210,
    collection: 'landscape',
    collections: ['landscape', 'canvas'],
    style: 'Impressionism',
    medium: 'Oil on canvas',
    materials: 'Oil on stretched linen canvas',
    dimensions: '48 × 36 in',
    size: 'Large',
    orientation: 'Landscape',
    colors: ['Blue', 'Neutral'],
    palette: ['#CBD9DA', '#E9E2D3', '#9CAFB2', '#C9B48C'],
    description:
      'A pale coastal horizon in soft blue and sand, painted wet into wet. Loose brushwork keeps the sea air in the surface.',
    story:
      'Julien painted this from the dunes near Camargue over three late afternoons, finishing the horizon from memory in the studio.',
    details: ['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Made to order in 3–4 weeks'],
    image: '/images/art/coastal-light.jpg',
    imageAlt: 'Soft blue coastal landscape painting with sand dunes',
    rating: 4.9,
    reviewCount: 21,
    availability: 'Made to order',
    printStock: 35,
    editionSize: 50,
    featured: true,
  },
  {
    slug: 'mist-over-the-valley',
    title: 'Mist Over the Valley',
    artist: 'julien-marchetti',
    year: 2026,
    price: 2950,
    printPrice: 190,
    collection: 'landscape',
    collections: ['landscape'],
    style: 'Atmospheric landscape',
    medium: 'Oil on canvas',
    materials: 'Oil on stretched cotton canvas',
    dimensions: '30 × 44 in',
    size: 'Medium',
    orientation: 'Portrait',
    colors: ['Green', 'Blue'],
    palette: ['#A9B3A2', '#C9D0CB', '#7E8C7C', '#E8E4D8'],
    description:
      'Sage and blue-grey layers of mist lifting from a green valley at dawn. A painting with real depth and quiet.',
    story:
      'One of a series of six dawn paintings made on the same ridge over a single spring. This is the last of the series still available as an original.',
    details: ['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Limited edition prints of 25'],
    image: '/images/art/mist-over-valley.jpg',
    imageAlt: 'Atmospheric painting of mist over a green valley at dawn',
    rating: 5,
    reviewCount: 9,
    availability: 'In stock',
    printStock: 25,
    editionSize: 25,
    limited: true,
    newArrival: true,
  },
  {
    slug: 'wild-peonies',
    title: 'Wild Peonies',
    artist: 'sofia-lindqvist',
    year: 2025,
    price: 3600,
    printPrice: 240,
    collection: 'nature',
    collections: ['nature', 'traditional', 'canvas'],
    style: 'Contemporary still life',
    medium: 'Oil on canvas',
    materials: 'Oil on stretched linen canvas',
    dimensions: '36 × 48 in',
    size: 'Large',
    orientation: 'Portrait',
    colors: ['Neutral', 'Earth'],
    palette: ['#F3E7DF', '#E3C1B8', '#B97C6F', '#EFE3D2'],
    description:
      'Cream and blush peonies in a stoneware vase on warm linen, painted in soft window light. Generous, romantic and richly worked.',
    story:
      'Sofia paints the same vase every summer. These peonies were cut from a neighbour’s garden in Södermalm and painted over four days as they opened.',
    details: ['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Ready to hang'],
    image: '/images/art/wild-peonies.jpg',
    imageAlt: 'Oil painting of cream and blush peonies in a stoneware vase',
    rating: 5,
    reviewCount: 27,
    availability: 'In stock',
    printStock: 50,
    editionSize: 50,
    bestseller: true,
    featured: true,
  },
  {
    slug: 'olive-branch',
    title: 'Olive Branch',
    artist: 'sofia-lindqvist',
    year: 2024,
    price: 1450,
    printPrice: 120,
    collection: 'traditional',
    collections: ['traditional', 'nature'],
    style: 'Botanical study',
    medium: 'Gouache on paper',
    materials: 'Gouache on 300 gsm cotton rag paper',
    dimensions: '28 × 20 in',
    size: 'Small',
    orientation: 'Landscape',
    colors: ['Green', 'Neutral'],
    palette: ['#8C9A76', '#DCD8C4', '#F4EFE2', '#5F6B4C'],
    description:
      'A delicate botanical study of olive branches in muted sage and ivory, painted in gouache on cotton rag.',
    story:
      'Part of a series of Mediterranean branches begun during a residency in Puglia. The paper is left with a generous ivory margin.',
    details: ['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Ships flat, unmounted'],
    image: '/images/art/olive-branch.jpg',
    imageAlt: 'Botanical gouache painting of olive branches on ivory paper',
    rating: 4.8,
    reviewCount: 12,
    availability: 'In stock',
    printStock: 70,
    editionSize: 100,
    limited: true,
  },
  {
    slug: 'quiet-figure',
    title: 'Quiet Figure',
    artist: 'adrian-cole',
    year: 2025,
    price: 5200,
    printPrice: 260,
    collection: 'portrait',
    collections: ['portrait', 'traditional'],
    style: 'Contemporary figurative',
    medium: 'Oil on linen',
    materials: 'Oil on stretched Belgian linen',
    dimensions: '24 × 32 in',
    size: 'Medium',
    orientation: 'Portrait',
    colors: ['Neutral', 'Earth'],
    palette: ['#E7D9CA', '#C6AB95', '#8E6F58', '#3F342C'],
    description:
      'A quiet profile in cream, taupe and warm brown. Loose, confident brushwork and a gaze turned inward.',
    story:
      'Painted from life over six sittings. Adrian kept the underdrawing visible at the jaw and shoulder, leaving the process in the painting.',
    details: ['One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included', 'Limited edition prints of 30'],
    image: '/images/art/quiet-figure.jpg',
    imageAlt: 'Contemporary portrait painting of a woman in profile in warm neutral tones',
    rating: 5,
    reviewCount: 16,
    availability: 'In stock',
    printStock: 30,
    editionSize: 30,
    limited: true,
    featured: true,
  },
  {
    slug: 'the-reader',
    title: 'The Reader',
    artist: 'adrian-cole',
    year: 2026,
    price: 4300,
    printPrice: 230,
    collection: 'portrait',
    collections: ['portrait', 'traditional'],
    style: 'Contemporary figurative',
    medium: 'Oil on linen',
    materials: 'Oil on stretched linen',
    dimensions: '40 × 30 in',
    size: 'Large',
    orientation: 'Landscape',
    colors: ['Earth', 'Gold'],
    palette: ['#C89A5F', '#8B5E3C', '#E8D6BD', '#3A2E26'],
    description:
      'A person reading by a window in warm amber and umber. Intimate, atmospheric and beautifully observed.',
    story:
      'The final painting in Adrian’s “Still Hours” series, shown at his 2026 New York exhibition. The original has found a private home.',
    details: ['Original sold — archival prints available', 'Signed in the plate', 'Certificate of authenticity included', 'Edition of 40 prints'],
    image: '/images/art/the-reader.jpg',
    imageAlt: 'Warm figurative painting of a person reading a book by a window',
    rating: 4.9,
    reviewCount: 11,
    availability: 'Sold out',
    printStock: 0,
    editionSize: 40,
    newArrival: true,
  },
  {
    slug: 'ember-nocturne',
    title: 'Ember Nocturne',
    artist: 'elara-voss',
    year: 2026,
    price: 6400,
    printPrice: 290,
    collection: 'abstract',
    collections: ['abstract', 'modern', 'canvas'],
    style: 'Abstract expressionism',
    medium: 'Oil, bronze pigment and gold leaf on canvas',
    materials: 'Oil, bronze pigment and 23-carat gold leaf on stretched linen',
    dimensions: '40 × 56 in',
    size: 'Oversized',
    orientation: 'Portrait',
    colors: ['Gold', 'Black & white'],
    palette: ['#1E1B17', '#7A5A35', '#C9A769', '#EFE6D5'],
    description:
      'Deep charcoal and warm bronze swept across ivory, with fragments of gold leaf that catch the light. A darker, more dramatic companion to Warm Silence and a gallery exclusive.',
    story:
      'Elara made this painting for Artora’s inaugural exclusive release, working at night over four months. The gold leaf was applied by hand in the final week; each fragment sits differently as the light moves.',
    details: ['Exclusive to Artora', 'One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included'],
    image: '/images/art/ember-nocturne.jpg',
    imageAlt: 'Dark abstract painting in charcoal, bronze and ivory with gold leaf',
    rating: 5,
    reviewCount: 8,
    availability: 'In stock',
    printStock: 25,
    editionSize: 25,
    exclusive: true,
    newArrival: true,
    featured: true,
  },
  {
    slug: 'the-long-afternoon',
    title: 'The Long Afternoon',
    artist: 'adrian-cole',
    year: 2026,
    price: 5600,
    printPrice: 270,
    collection: 'portrait',
    collections: ['portrait', 'traditional'],
    style: 'Contemporary figurative',
    medium: 'Oil on linen',
    materials: 'Oil on stretched Belgian linen',
    dimensions: '40 × 30 in',
    size: 'Large',
    orientation: 'Landscape',
    colors: ['Earth', 'Gold'],
    palette: ['#D9A76A', '#A9774A', '#EFE1CB', '#5A4635'],
    description:
      'A figure at rest in the last warm light of the day, painted in amber, cream and umber. Quiet, generous and held exclusively by Artora.',
    story:
      'Adrian painted this over the course of a single autumn, returning to the same window each afternoon at four o’clock. It is the first work released through the gallery’s exclusive programme.',
    details: ['Exclusive to Artora', 'One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included'],
    image: '/images/art/the-long-afternoon.jpg',
    imageAlt: 'Warm contemporary portrait painting of a seated figure in afternoon light',
    rating: 5,
    reviewCount: 6,
    availability: 'In stock',
    printStock: 20,
    editionSize: 20,
    exclusive: true,
    newArrival: true,
  },
  {
    slug: 'still-horizon',
    title: 'Still Horizon',
    artist: 'julien-marchetti',
    year: 2026,
    price: 4200,
    printPrice: 230,
    collection: 'landscape',
    collections: ['landscape', 'canvas', 'minimalist'],
    style: 'Atmospheric landscape',
    medium: 'Oil on canvas',
    materials: 'Oil and cold wax on stretched linen',
    dimensions: '48 × 36 in',
    size: 'Large',
    orientation: 'Landscape',
    colors: ['Neutral', 'Gold'],
    palette: ['#EFE7D8', '#D8C7AC', '#B9C0B2', '#C2A878'],
    description:
      'A pale horizon over still water in ivory, stone and brushed gold. Julien’s most restrained landscape to date, available only through Artora.',
    story:
      'Painted at dawn across a fortnight on the Étang de Vaccarès, then resolved in the studio. The gold in the sky was added with a palette knife in the final sitting.',
    details: ['Exclusive to Artora', 'One-of-one original', 'Signed lower right', 'Certificate of authenticity included'],
    image: '/images/art/still-horizon.jpg',
    imageAlt: 'Pale abstract landscape painting with a still horizon and brushed gold sky',
    rating: 4.9,
    reviewCount: 5,
    availability: 'In stock',
    printStock: 30,
    editionSize: 30,
    exclusive: true,
    newArrival: true,
    featured: true,
  },
]

// ---------------------------------------------------------------------------
// Framing and delivery

export type Frame = { id: 'none' | 'oak' | 'black' | 'gilt'; name: string; price: number; swatch: string; note: string }

export const FRAMES: Frame[] = [
  { id: 'none', name: 'Unframed', price: 0, swatch: '#EFE7DA', note: 'Canvas edge, ready to hang' },
  { id: 'oak', name: 'Natural oak', price: 160, swatch: '#C9A876', note: 'Solid oak float frame' },
  { id: 'black', name: 'Matte black', price: 160, swatch: '#26241F', note: 'Slim gallery frame' },
  { id: 'gilt', name: 'Antique gilt', price: 240, swatch: '#B08A4A', note: 'Hand-finished gold leaf' },
]

export const findFrame = (id: string) => FRAMES.find((f) => f.id === id)

export const SIZES: Size[] = ['Small', 'Medium', 'Large', 'Oversized']
export const ORIENTATIONS: Orientation[] = ['Portrait', 'Landscape', 'Square']
export const COLOR_FAMILIES: ColorFamily[] = ['Neutral', 'Gold', 'Green', 'Blue', 'Earth', 'Black & white']
export const AVAILABILITIES: Availability[] = ['In stock', 'Made to order', 'Sold out']

export const STYLES = [...new Set(ARTWORKS.map((a) => a.style))]

// ---------------------------------------------------------------------------
// Editorial content

export const REVIEWS = [
  {
    name: 'Caroline M.',
    place: 'Brooklyn, NY',
    rating: 5,
    work: 'Warm Silence',
    body: 'The painting is even more beautiful in person — it changes with the morning light. The packing was extraordinary and it arrived in three days.',
  },
  {
    name: 'Daniel R.',
    place: 'London, UK',
    rating: 5,
    work: 'Still Morning',
    body: 'I was nervous about buying art online. Artora sent a video of the surface and answered every question. It is now the calmest thing in our flat.',
  },
  {
    name: 'Aiko T.',
    place: 'San Francisco, CA',
    rating: 5,
    work: 'Wild Peonies',
    body: 'A proper gallery experience from start to finish. The certificate, the framing, the handwritten note — it all felt considered.',
  },
  {
    name: 'Marcus W.',
    place: 'Chicago, IL',
    rating: 5,
    work: 'Coastal Light',
    body: 'The made-to-order timeline was accurate and Julien sent progress photographs. The finished piece is stunning above our fireplace.',
  },
]

export const FAQS = [
  {
    q: 'How do I know the artwork is authentic?',
    a: 'Every original and limited-edition print ships with a signed certificate of authenticity from the artist and Artora, including the title, year, medium and edition number where relevant.',
  },
  {
    q: 'How is a painting shipped?',
    a: 'Originals travel in a custom-built crate with archival wrapping and full insurance. We use white-glove art couriers for large works and tracked express for prints. Shipping is complimentary over $500.',
  },
  {
    q: 'Can I see more images before buying?',
    a: 'Yes. Email studio@artora.gallery with the work you are considering and we will send additional photographs, a short video of the surface, and scale images in a room.',
  },
  {
    q: 'What is your returns policy?',
    a: 'You have 14 days from delivery to return an artwork in its original packaging for a full refund, less return shipping. Commissions and custom-framed works are final sale.',
  },
  {
    q: 'Do you frame the work?',
    a: 'We offer natural oak, matte black and hand-finished gilt float frames at checkout. Prints can also be ordered unframed. Our framers use museum glass and archival mounts.',
  },
  {
    q: 'Can I commission a painting?',
    a: 'Several of our artists accept commissions. Write to us with the dimensions, palette and room photographs and we will introduce you to the right artist.',
  },
]

export const ABOUT = {
  mission:
    'Artora exists to make original art part of everyday life. We work directly with a small group of painters, show their work honestly, and send it to you with the care of a gallery.',
  values: [
    {
      title: 'Artists first',
      body: 'We work directly with every painter on the roster and share 70% of each sale. No middlemen, no mass reproduction disguised as original work.',
    },
    {
      title: 'Made by hand',
      body: 'Each original is one of one. Prints are archival giclée editions, numbered and approved by the artist before release.',
    },
    {
      title: 'Considered spaces',
      body: 'We help you choose work for the room, not the other way around — with scale guidance, framing advice and room previews.',
    },
    {
      title: 'Kept for decades',
      body: 'Archival materials, museum-standard framing and honest care advice, so the work outlives us all.',
    },
  ],
  process: [
    { step: '01', title: 'Discover', body: 'Browse by collection, colour or the wall you have in mind. Every work lists true dimensions and scale.' },
    { step: '02', title: 'Ask', body: 'Request extra photographs, a surface video or a room mock-up. A real person replies within one working day.' },
    { step: '03', title: 'Acquire', body: 'Buy securely online or reserve with our studio. Framing is available at checkout.' },
    { step: '04', title: 'Receive', body: 'Insured, tracked delivery in archival packing, with the certificate and care card inside.' },
  ],
}

export const HOME = {
  heroEyebrow: 'Curated original art',
  heroTitle: 'Bring Art Into Your Everyday Life.',
  heroBody: 'Discover timeless paintings and extraordinary artwork curated for your space.',
  limitedTitle: 'The Quiet Collection',
  limitedBody: 'A small release of atmospheric works, each with a numbered edition and a certificate signed by the artist.',
  newsletterTitle: 'A quieter kind of newsletter.',
  newsletterBody: 'New works, studio notes and private previews. Once a month, never more.',
}

// Storefront copy and studio details the admin dashboard can edit.
export type Settings = {
  tagline: string
  email: string
  phone: string
  address: string
  hours: string
  heroEyebrow: string
  heroTitle: string
  heroTitleAccent: string
  heroBody: string
  heroSlug: string
  limitedTitle: string
  limitedBody: string
  newsletterTitle: string
  newsletterBody: string
}

export const DEFAULT_SETTINGS: Settings = {
  tagline: SITE.tagline,
  email: SITE.email,
  phone: SITE.phone,
  address: SITE.address,
  hours: SITE.hours,
  heroEyebrow: HOME.heroEyebrow,
  heroTitle: 'Bring Art Into Your',
  heroTitleAccent: 'Everyday Life.',
  heroBody: HOME.heroBody,
  heroSlug: 'warm-silence',
  limitedTitle: HOME.limitedTitle,
  limitedBody: HOME.limitedBody,
  newsletterTitle: HOME.newsletterTitle,
  newsletterBody: HOME.newsletterBody,
}

export const SHIPPING = {
  freeOver: 500,
  flat: 45,
  taxRate: 0.08,
  returnsDays: 14,
}

export const STORAGE_KEYS = {
  cart: 'artora:cart:v1',
  wishlist: 'artora:wishlist:v1',
  orders: 'artora:orders:v1',
  user: 'artora:user:v1',
  users: 'artora:users:v1',
  catalogue: 'artora:catalogue:v3',
  artists: 'artora:artists:v1',
  collections: 'artora:collections:v1',
  settings: 'artora:settings:v1',
}

export const DEMO_ORDERS = [
  { id: 'AR-8F2K1M', date: '2026-11-24', customer: 'Caroline Meyer', email: 'caroline@example.com', city: 'Brooklyn, NY', items: 1, total: 5184, status: 'Delivered' },
  { id: 'AR-7Q4P9L', date: '2026-11-20', customer: 'Daniel Reyes', email: 'daniel@example.com', city: 'London, UK', items: 1, total: 2808, status: 'Shipped' },
  { id: 'AR-6T1R3C', date: '2026-11-18', customer: 'Aiko Tanaka', email: 'aiko@example.com', city: 'San Francisco, CA', items: 2, total: 4520, status: 'In studio' },
  { id: 'AR-5N8V2B', date: '2026-11-12', customer: 'Marcus Webb', email: 'marcus@example.com', city: 'Chicago, IL', items: 1, total: 4212, status: 'Delivered' },
  { id: 'AR-4H6J7D', date: '2026-11-08', customer: 'Priya Shah', email: 'priya@example.com', city: 'Austin, TX', items: 1, total: 1944, status: 'Delivered' },
] as const
