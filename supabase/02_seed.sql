-- Artora · catalogue seed
-- Run after supabase/01_schema.sql. Re-running is safe: existing rows are kept.
-- These are the 13 paintings the storefront shipped with, now database-driven.

insert into public.categories (id, name, short, blurb, description, image, sort_order) values
  ('abstract', 'Abstract Art', 'Abstract', 'Gesture, colour and quiet emotion.', 'Layered pigment and open gesture. These works are led by colour and feeling rather than subject, and they bring warmth and movement to a room.', '/images/art/warm-silence.jpg', 0),
  ('modern', 'Modern Art', 'Modern', 'Composed, confident, contemporary.', 'Considered forms and restrained colour fields from artists working at the edge of abstraction today.', '/images/art/golden-hour-study.jpg', 10),
  ('landscape', 'Landscape Paintings', 'Landscape', 'Light, weather and wide horizons.', 'Coastlines, valleys and the hour before dusk, held in paint. Landscapes that give a room distance and calm.', '/images/art/coastal-light.jpg', 20),
  ('nature', 'Nature & Floral', 'Nature & Floral', 'Botanical studies and garden still lifes.', 'Peonies, olive branches and the rhythm of the garden, painted from life in oil and gouache.', '/images/art/wild-peonies.jpg', 30),
  ('minimalist', 'Minimalist Art', 'Minimalist', 'Space, surface and a single line.', 'Quiet surfaces in plaster, gesso and gold leaf. Works that let a room breathe.', '/images/art/still-morning.jpg', 40),
  ('traditional', 'Traditional Art', 'Traditional', 'Time-honoured subjects, beautifully made.', 'Still life, botanical studies and figurative painting in the classical tradition, made with contemporary sensitivity.', '/images/art/olive-branch.jpg', 50),
  ('portrait', 'Portrait Art', 'Portrait', 'Presence, gaze and human warmth.', 'Figurative works that hold a room. Portraits and intimate studies in oil on linen.', '/images/art/quiet-figure.jpg', 60),
  ('canvas', 'Canvas Paintings', 'Canvas', 'Original canvas, ready to hang.', 'Original works on stretched linen and cotton canvas — the pieces at the heart of the gallery.', '/images/art/ivory-field.jpg', 70)
on conflict (id) do nothing;

insert into public.products (
  slug, title, artist_slug, year, price, print_price, collection_id, style, medium, materials, dimensions, size, orientation,
  colors, palette, description, story, details, image_url, image_alt, rating, review_count, availability, print_stock,
  edition_size, bestseller, new_arrival, limited, exclusive, featured, sort_order
) values
  (
    'warm-silence', 'Warm Silence', 'elara-voss', 2025, 4800, 220, 'abstract', 'Abstract expressionism',
    'Oil and cold wax on canvas', 'Oil, cold wax, pigment on stretched cotton canvas', '36 × 48 in', 'Large', 'Portrait',
    array['Neutral', 'Gold'], array['#EFE6D5', '#D8C3A0', '#B08A4A', '#F7F3EA'],
    'A large, luminous abstract in ivory, sand and soft gold. Built in many thin layers and scraped back, the surface shifts with the light through the day.',
    'Painted over eleven weeks in Elara’s Lisbon studio, Warm Silence began as a study of late afternoon light on a plaster wall. The final surface holds more than forty layers of oil and cold wax.',
    array['One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included', 'Ready to hang'],
    '/images/art/warm-silence.jpg', 'Warm ivory and gold abstract painting with layered impasto texture',
    5, 24, 'In stock', 40, 50, true, true, false, false, true, 0
  ),
  (
    'golden-hour-study', 'Golden Hour Study', 'elara-voss', 2026, 3200, 180, 'modern', 'Colour field',
    'Acrylic and pigment on linen', 'Acrylic, marble dust and pigment on Belgian linen', '40 × 30 in', 'Medium', 'Landscape',
    array['Gold', 'Earth'], array['#D9A15B', '#B4673A', '#EFDDBF', '#8E5A32'],
    'A warm colour field in ochre, burnt sienna and pale gold. Horizontal bands of pigment give the painting the calm of a horizon at dusk.',
    'A companion to Warm Silence, this study was made in a single season of warm evenings. The marble dust in the paint gives the surface a soft, chalky light.',
    array['One-of-one original', 'Signed on the reverse', 'Certificate of authenticity included', 'Framing available'],
    '/images/art/golden-hour-study.jpg', 'Warm ochre and burnt sienna colour field painting',
    4.9, 18, 'In stock', 60, 75, false, true, false, false, true, 10
  ),
  (
    'still-morning', 'Still Morning', 'mira-adeyemi', 2025, 2600, 160, 'minimalist', 'Minimalism',
    'Gesso and charcoal on linen', 'Gesso, plaster and charcoal on stretched linen', '30 × 40 in', 'Medium', 'Portrait',
    array['Neutral', 'Black & white'], array['#F6F1E7', '#E4D9C7', '#3A362E', '#FBF8F2'],
    'An off-white plaster surface crossed by one deliberate charcoal line. Quiet, precise and endlessly re-readable.',
    'Mira builds each surface over several weeks, sanding between layers. The single line is drawn in one breath, at the very end, and cannot be corrected.',
    array['One-of-one original', 'Signed on the reverse', 'Certificate of authenticity included', 'Float frame recommended'],
    '/images/art/still-morning.jpg', 'Minimalist off-white painting with a single fine charcoal line',
    4.8, 31, 'In stock', 80, 100, true, false, false, false, true, 20
  ),
  (
    'ivory-field', 'Ivory Field', 'mira-adeyemi', 2026, 1850, 140, 'canvas', 'Textural minimalism',
    'Plaster and gold leaf on canvas', 'Plaster, gesso and 23-carat gold leaf on canvas', '24 × 24 in', 'Small', 'Square',
    array['Neutral', 'Gold'], array['#F1E9DA', '#DCCBB2', '#C3A165', '#FAF6EE'],
    'A small, deeply textured square in ivory plaster with a whisper of gold leaf along the upper edge. Made to be lived with closely.',
    'The gold leaf was applied last, in a thin broken line that catches the light only from certain angles. Mira describes it as “a painting that keeps a small secret”.',
    array['One-of-one original', 'Signed on the reverse', 'Certificate of authenticity included', 'Ready to hang'],
    '/images/art/ivory-field.jpg', 'Textured ivory plaster square painting with subtle gold leaf',
    4.9, 14, 'In stock', 45, 50, true, false, false, false, false, 30
  ),
  (
    'coastal-light', 'Coastal Light', 'julien-marchetti', 2025, 3900, 210, 'landscape', 'Impressionism',
    'Oil on canvas', 'Oil on stretched linen canvas', '48 × 36 in', 'Large', 'Landscape',
    array['Blue', 'Neutral'], array['#CBD9DA', '#E9E2D3', '#9CAFB2', '#C9B48C'],
    'A pale coastal horizon in soft blue and sand, painted wet into wet. Loose brushwork keeps the sea air in the surface.',
    'Julien painted this from the dunes near Camargue over three late afternoons, finishing the horizon from memory in the studio.',
    array['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Made to order in 3–4 weeks'],
    '/images/art/coastal-light.jpg', 'Soft blue coastal landscape painting with sand dunes',
    4.9, 21, 'Made to order', 35, 50, false, false, false, false, true, 40
  ),
  (
    'mist-over-the-valley', 'Mist Over the Valley', 'julien-marchetti', 2026, 2950, 190, 'landscape', 'Atmospheric landscape',
    'Oil on canvas', 'Oil on stretched cotton canvas', '30 × 44 in', 'Medium', 'Portrait',
    array['Green', 'Blue'], array['#A9B3A2', '#C9D0CB', '#7E8C7C', '#E8E4D8'],
    'Sage and blue-grey layers of mist lifting from a green valley at dawn. A painting with real depth and quiet.',
    'One of a series of six dawn paintings made on the same ridge over a single spring. This is the last of the series still available as an original.',
    array['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Limited edition prints of 25'],
    '/images/art/mist-over-valley.jpg', 'Atmospheric painting of mist over a green valley at dawn',
    5, 9, 'In stock', 25, 25, false, true, true, false, false, 50
  ),
  (
    'wild-peonies', 'Wild Peonies', 'sofia-lindqvist', 2025, 3600, 240, 'nature', 'Contemporary still life',
    'Oil on canvas', 'Oil on stretched linen canvas', '36 × 48 in', 'Large', 'Portrait',
    array['Neutral', 'Earth'], array['#F3E7DF', '#E3C1B8', '#B97C6F', '#EFE3D2'],
    'Cream and blush peonies in a stoneware vase on warm linen, painted in soft window light. Generous, romantic and richly worked.',
    'Sofia paints the same vase every summer. These peonies were cut from a neighbour’s garden in Södermalm and painted over four days as they opened.',
    array['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Ready to hang'],
    '/images/art/wild-peonies.jpg', 'Oil painting of cream and blush peonies in a stoneware vase',
    5, 27, 'In stock', 50, 50, true, false, false, false, true, 60
  ),
  (
    'olive-branch', 'Olive Branch', 'sofia-lindqvist', 2024, 1450, 120, 'traditional', 'Botanical study',
    'Gouache on paper', 'Gouache on 300 gsm cotton rag paper', '28 × 20 in', 'Small', 'Landscape',
    array['Green', 'Neutral'], array['#8C9A76', '#DCD8C4', '#F4EFE2', '#5F6B4C'],
    'A delicate botanical study of olive branches in muted sage and ivory, painted in gouache on cotton rag.',
    'Part of a series of Mediterranean branches begun during a residency in Puglia. The paper is left with a generous ivory margin.',
    array['One-of-one original', 'Signed lower right', 'Certificate of authenticity included', 'Ships flat, unmounted'],
    '/images/art/olive-branch.jpg', 'Botanical gouache painting of olive branches on ivory paper',
    4.8, 12, 'In stock', 70, 100, false, false, true, false, false, 70
  ),
  (
    'quiet-figure', 'Quiet Figure', 'adrian-cole', 2025, 5200, 260, 'portrait', 'Contemporary figurative',
    'Oil on linen', 'Oil on stretched Belgian linen', '24 × 32 in', 'Medium', 'Portrait',
    array['Neutral', 'Earth'], array['#E7D9CA', '#C6AB95', '#8E6F58', '#3F342C'],
    'A quiet profile in cream, taupe and warm brown. Loose, confident brushwork and a gaze turned inward.',
    'Painted from life over six sittings. Adrian kept the underdrawing visible at the jaw and shoulder, leaving the process in the painting.',
    array['One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included', 'Limited edition prints of 30'],
    '/images/art/quiet-figure.jpg', 'Contemporary portrait painting of a woman in profile in warm neutral tones',
    5, 16, 'In stock', 30, 30, false, false, true, false, true, 80
  ),
  (
    'the-reader', 'The Reader', 'adrian-cole', 2026, 4300, 230, 'portrait', 'Contemporary figurative',
    'Oil on linen', 'Oil on stretched linen', '40 × 30 in', 'Large', 'Landscape',
    array['Earth', 'Gold'], array['#C89A5F', '#8B5E3C', '#E8D6BD', '#3A2E26'],
    'A person reading by a window in warm amber and umber. Intimate, atmospheric and beautifully observed.',
    'The final painting in Adrian’s “Still Hours” series, shown at his 2026 New York exhibition. The original has found a private home.',
    array['Original sold — archival prints available', 'Signed in the plate', 'Certificate of authenticity included', 'Edition of 40 prints'],
    '/images/art/the-reader.jpg', 'Warm figurative painting of a person reading a book by a window',
    4.9, 11, 'Sold out', 0, 40, false, true, false, false, false, 90
  ),
  (
    'ember-nocturne', 'Ember Nocturne', 'elara-voss', 2026, 6400, 290, 'abstract', 'Abstract expressionism',
    'Oil, bronze pigment and gold leaf on canvas', 'Oil, bronze pigment and 23-carat gold leaf on stretched linen', '40 × 56 in', 'Oversized', 'Portrait',
    array['Gold', 'Black & white'], array['#1E1B17', '#7A5A35', '#C9A769', '#EFE6D5'],
    'Deep charcoal and warm bronze swept across ivory, with fragments of gold leaf that catch the light. A darker, more dramatic companion to Warm Silence and a gallery exclusive.',
    'Elara made this painting for Artora’s inaugural exclusive release, working at night over four months. The gold leaf was applied by hand in the final week; each fragment sits differently as the light moves.',
    array['Exclusive to Artora', 'One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included'],
    '/images/art/ember-nocturne.jpg', 'Dark abstract painting in charcoal, bronze and ivory with gold leaf',
    5, 8, 'In stock', 25, 25, false, true, false, true, true, 100
  ),
  (
    'the-long-afternoon', 'The Long Afternoon', 'adrian-cole', 2026, 5600, 270, 'portrait', 'Contemporary figurative',
    'Oil on linen', 'Oil on stretched Belgian linen', '40 × 30 in', 'Large', 'Landscape',
    array['Earth', 'Gold'], array['#D9A76A', '#A9774A', '#EFE1CB', '#5A4635'],
    'A figure at rest in the last warm light of the day, painted in amber, cream and umber. Quiet, generous and held exclusively by Artora.',
    'Adrian painted this over the course of a single autumn, returning to the same window each afternoon at four o’clock. It is the first work released through the gallery’s exclusive programme.',
    array['Exclusive to Artora', 'One-of-one original', 'Signed and dated on the reverse', 'Certificate of authenticity included'],
    '/images/art/the-long-afternoon.jpg', 'Warm contemporary portrait painting of a seated figure in afternoon light',
    5, 6, 'In stock', 20, 20, false, true, false, true, false, 110
  ),
  (
    'still-horizon', 'Still Horizon', 'julien-marchetti', 2026, 4200, 230, 'landscape', 'Atmospheric landscape',
    'Oil on canvas', 'Oil and cold wax on stretched linen', '48 × 36 in', 'Large', 'Landscape',
    array['Neutral', 'Gold'], array['#EFE7D8', '#D8C7AC', '#B9C0B2', '#C2A878'],
    'A pale horizon over still water in ivory, stone and brushed gold. Julien’s most restrained landscape to date, available only through Artora.',
    'Painted at dawn across a fortnight on the Étang de Vaccarès, then resolved in the studio. The gold in the sky was added with a palette knife in the final sitting.',
    array['Exclusive to Artora', 'One-of-one original', 'Signed lower right', 'Certificate of authenticity included'],
    '/images/art/still-horizon.jpg', 'Pale abstract landscape painting with a still horizon and brushed gold sky',
    4.9, 5, 'In stock', 30, 30, false, true, false, true, true, 120
  )
on conflict (slug) do nothing;

insert into public.product_categories (product_slug, category_id)
select *
from (
  values
    ('warm-silence', 'abstract'), ('warm-silence', 'modern'), ('warm-silence', 'canvas'),
    ('golden-hour-study', 'modern'), ('golden-hour-study', 'abstract'), ('golden-hour-study', 'canvas'),
    ('still-morning', 'minimalist'), ('still-morning', 'modern'),
    ('ivory-field', 'canvas'), ('ivory-field', 'minimalist'), ('ivory-field', 'abstract'), ('ivory-field', 'modern'),
    ('coastal-light', 'landscape'), ('coastal-light', 'canvas'),
    ('mist-over-the-valley', 'landscape'),
    ('wild-peonies', 'nature'), ('wild-peonies', 'traditional'), ('wild-peonies', 'canvas'),
    ('olive-branch', 'traditional'), ('olive-branch', 'nature'),
    ('quiet-figure', 'portrait'), ('quiet-figure', 'traditional'),
    ('the-reader', 'portrait'), ('the-reader', 'traditional'),
    ('ember-nocturne', 'abstract'), ('ember-nocturne', 'modern'), ('ember-nocturne', 'canvas'),
    ('the-long-afternoon', 'portrait'), ('the-long-afternoon', 'traditional'),
    ('still-horizon', 'landscape'), ('still-horizon', 'canvas'), ('still-horizon', 'minimalist')
) as v(product_slug, category_id)
on conflict do nothing;
