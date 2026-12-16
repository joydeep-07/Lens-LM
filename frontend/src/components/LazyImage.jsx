/**
 * Reusable image component that defaults to native lazy loading and async
 * decoding while supporting priority eager loading for above-the-fold images.
 */
const LazyImage = ({
  src,
  alt = "",
  priority = false,
  loading,
  decoding = "async",
  fetchPriority,
  className = "",
  width,
  height,
  ...rest
}) => {
  const resolvedLoading = loading ?? (priority ? "eager" : "lazy");
  const resolvedFetchPriority = fetchPriority ?? (priority ? "high" : undefined);

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={resolvedLoading}
      decoding={decoding}
      fetchPriority={resolvedFetchPriority}
      className={className}
      {...rest}
    />
  );
};

export default LazyImage;
