export const autumnTourId = "autumn";
export const autumnTourUrl = `${import.meta.env.BASE_URL}?tour=${autumnTourId}`;
export const autumnTourDepartures = [
  { id: "october-03", first: "03", last: "09", label: "3–9 October" },
  { id: "october-24", first: "24", last: "30", label: "24–30 October" },
];

export const autumnTourDays = [
  {
    title: "Bishkek & Ala-Archa",
    description: "Meet your guide at the airport, visit Ala-Too Square and head into Ala-Archa National Park. End the day with a Kyrgyz welcome dinner.",
    transfer: "30 km · 40 min",
    stay: "4-star hotel in Bishkek",
    photoCount: 4,
    featuredIndex: 1,
  },
  {
    title: "Chon-Kemin Valley",
    description: "Spend four hours on horseback through meadows and forest. Stop for a picnic, then share a home-style dinner at your guesthouse.",
    transfer: "160 km · 2.5 hr",
    stay: "Guesthouse in Chon-Kemin",
    photoCount: 4,
    featuredIndex: 2,
  },
  {
    title: "Aksai Canyons & Bokonbaevo",
    description: "Walk through the Aksai Canyons and see a traditional eagle hunting demonstration before settling in on the south shore of Issyk-Kul.",
    transfer: "190 km · 3.5 hr",
    stay: "Guesthouse on South Issyk-Kul",
    photoCount: 4,
  },
  {
    title: "Fairy Tale Canyon, Barskoon & Karakol",
    description: "Explore the colourful canyon and Barskoon’s waterfalls, then see how a traditional yurt is built on the way to Karakol.",
    transfer: "130 km · 3 hr",
    stay: "Hotel in Karakol",
    photoCount: 4,
  },
  {
    title: "Jeti-Oguz & Kok-Zhayik",
    description: "Explore Karakol, see the red cliffs of Jeti-Oguz and spend the afternoon riding or walking in Kok-Zhayik before a night in a yurt.",
    transfer: "35 km · 1 hr",
    stay: "Mountain yurt in Kok-Zhayik",
    photoCount: 4,
  },
  {
    title: "North Issyk-Kul to Bishkek",
    description: "Take a boat ride on Issyk-Kul, then follow the north shore back to Bishkek for a farewell dinner.",
    transfer: "440 km · 7 hr",
    stay: "4-star hotel in Bishkek",
    photoCount: 3,
    featuredIndex: 1,
  },
  {
    title: "Departure from Bishkek",
    description: "Have breakfast in Bishkek before your transfer to the airport.",
    transfer: "Airport transfer included",
    photoCount: 1,
  },
].map(({ photoCount, featuredIndex = 0, ...day }, dayIndex) => ({
  ...day,
  featuredIndex,
  photos: Array.from({ length: photoCount }, (_, photoIndex) => {
    const filename = `day-${dayIndex + 1}-${photoIndex + 1}.webp`;
    const directory = `${import.meta.env.BASE_URL}assets/autumn-tour/`;
    return {
      src: directory + filename,
      thumbnail: directory + "thumbs/" + filename,
      label: `${day.title}, photo ${photoIndex + 1}`,
    };
  }),
}));

export const autumnTourInclusions = [
  "Six nights in hotels, guesthouses and a mountain yurt",
  "Breakfast, lunch and dinner on tour",
  "English-speaking guide, transfers and airport pick-up and drop-off",
  "Horse rental, eagle hunting demonstration and yurt workshop",
  "Entrance and environmental fees, plus drinking water in the vehicle",
];

export const autumnTourExclusions = [
  "International flights",
  "Travel and medical insurance",
  "Personal expenses",
  "Single room supplement",
];

export const autumnTourQuestions = [
  ["What should I pack?", "Pack walking shoes, warm layers, sun protection, swimwear, a power bank and any personal medication. Bring some cash for small purchases outside the cities."],
  ["What are the stays like?", "Expect twin-share hotel and guesthouse rooms where available. The mountain yurts in Kok-Zhayik have shared toilets and limited electricity."],
  ["Pricing and reservation", "The published partner rate is $1,350 per person, with a $250 non-refundable deposit and the remaining $1,100 listed as due 30 days before departure. Contact Kyrgyzest to confirm which rate and payment terms apply to your booking."],
].map(([q, text]) => ({ q, a: [{ text }] }));
