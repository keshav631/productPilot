function Container({ children, className = '', narrow = false }) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${
        narrow ? 'max-w-lg' : 'max-w-6xl'
      } ${className}`}
    >
      {children}
    </div>
  )
}

export default Container
