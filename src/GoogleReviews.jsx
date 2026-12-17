import React from "react";
import reviews from "./data/googleReviews.json";

const entries = reviews.map(review => ({ ...review, name: review.author }));
const writeURL = "https://search.google.com/local/writereview?placeid=ChIJ2RDga_QoVWARggsfx8IvlZI";

export default function GoogleReviews({ Carousel, listing, onRead, onOpenPhotos }) {
  return (
    <Carousel
      google
      entries={entries}
      onRead={onRead}
      onOpenPhotos={onOpenPhotos}
      actions={
        <div className="google-review-links">
          <a href={listing} target="_blank" rel="noopener noreferrer">All Google reviews <i className="ri-arrow-right-up-line" /></a>
          <a href={writeURL} target="_blank" rel="noopener noreferrer">Write a review <i className="ri-pencil-line" /></a>
        </div>
      }
    />
  );
}
