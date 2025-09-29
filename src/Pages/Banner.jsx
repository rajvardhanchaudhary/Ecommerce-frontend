import React, { useState, useEffect } from 'react';
import '../Styles/Banner.css';

const Banner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const banners = [
    {
      title: "Best Deal Online on smart watches",
      subtitle: "SMART WEARABLE.",
      discount: "UP to 80% OFF",
      image: "https://www.pngmart.com/files/3/Rolex-Watch-Transparent-PNG.png" 
    },
    {
      title: "Premium Quality & Design",
      subtitle: "LUXURY COLLECTION.",
      discount: "UP to 70% OFF",
      image: "https://www.pngmart.com/files/3/Ladies-Watch-PNG-Photos.png"
    },
    {
      title: "New Fitness Tracker Series",
      subtitle: "HEALTH MONITORING.",
      discount: "UP to 65% OFF",
      image: "https://www.pngmart.com/files/3/Rolex-Watch-PNG-Transparent-Image.png" 
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 5000);
    
    return () => clearInterval(interval);
  }, [banners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  return (
    <div className="banner-container">
      <div className="banner-slider">
        {banners.map((banner, index) => (
          <div 
            key={index} 
            className={`banner-slide ${index === currentSlide ? 'active' : ''}`}
          >
            <div className="banner-content">
              <h3 className="subtitle">{banner.subtitle}</h3>
              <h1 className="banner-title">{banner.title}</h1>
              <h2 className="banner-discount">{banner.discount}</h2>
              <button className="cta-button">SHOP NOW</button>
            </div>
            
            <div className="watch-container">
              <img src={banner.image} alt="Smart Watch" className="watch-image" />
              <div className="circle circle-1"></div>
              <div className="circle circle-2"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <button className="nav-button left-nav" onClick={prevSlide}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 19L9 13L15 7" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <button className="nav-button right-nav" onClick={nextSlide}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M9 19L15 13L9 7" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <div className="dots">
        {banners.map((_, index) => (
          <button
            key={index}
            className={`dot ${index === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(index)}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default Banner;