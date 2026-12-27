import React from 'react';

// Slowly spinning cube with four photos on its sides
const PhotoCube = ({ images }) => (
  <div className="photo-cube-stage" aria-hidden="true">
    <div className="photo-cube">
      {images.slice(0, 4).map((img, i) => <img key={img} src={img} alt="" style={{ '--at': `${i * 90}deg` }} />)}
      <span className="is-top">OASIS</span>
      <span className="is-bottom" />
    </div>
  </div>
);

export default PhotoCube;
