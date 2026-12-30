// A rendered project cover, in two sizes and two formats.
const Picture = ({ name, alt, className = "", sizes = "(min-width: 1024px) 50vw, 100vw", eager = false }) => (
  <picture>
    <source type="image/avif" srcSet={`/work/${name}-640.avif 640w, /work/${name}.avif 1200w`} sizes={sizes} />
    <img
      src={`/work/${name}.webp`}
      srcSet={`/work/${name}-640.webp 640w, /work/${name}.webp 1200w`}
      sizes={sizes}
      width="1200"
      height="750"
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  </picture>
);

export default Picture;
