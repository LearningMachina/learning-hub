"use client";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import Image from "next/image";
import ReviewCard from "./ReviewCard";

const responsive = {
  desktop: {
    breakpoint: { max: 3000, min: 1324 },
    items: 1,
    slidesToSlide: 1, // optional, default to 1.
  },
  tablet: {
    breakpoint: { max: 1324, min: 764 },
    items: 1,
    slidesToSlide: 1, // optional, default to 1.
  },
  mobile: {
    breakpoint: { max: 764, min: 0 },
    items: 1,
    slidesToSlide: 1, // optional, default to 1.
  },
};

const reviews = [
  {
    image: "/images/u1.jpg",
    name: "John Doe",
    role: "Engineer",
    comment:
      "Their approach is clear and transparent, with competitive pricing. We got a high-performing and easy-to-use application.",
  },
  {
    image: "/images/u2.jpg",
    name: "Jessica Doe",
    role: "Content Creator",
    comment:
      "Thanks to their AI expertise, we were able to automate several processes and save valuable time.",
  },
  {
    image: "/images/u3.jpg",
    name: "Jason Doe",
    role: "Web Developer",
    comment:
      "A professional team that understood our needs and developed a tailored AI solution. The result exceeded our expectations!",
  },
  {
    image: "/images/u2.jpg",
    name: "Ismahane Kourtin",
    role: "Engineer & Entrepreneur",
    comment:
      "A reliable and innovative partner, always at the forefront of new AI technologies. I highly recommend their services.",
  },
];

export default function Slider() {
  return (
    <Carousel
      renderDotsOutside={false}
      arrows={true}
      responsive={responsive}
      ssr={true} // means to render carousel on server-side.
      infinite={true}
      autoPlay={true}
      autoPlaySpeed={5000}
      keyBoardControl={true}
    >
      {reviews.map((obj, index) => (
        <div key={index}>
          <ReviewCard
            image={obj.image}
            name={obj.name}
            role={obj.role}
            comment={obj.comment}
          />
        </div>
      ))}
    </Carousel>
  );
}
