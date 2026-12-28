import { useEffect, useRef } from 'react'

// Revela o conteúdo uma única vez, quando ele entra na tela
export default function Surge({ as: Marca = 'div', className = '', ...resto }) {
  const ref = useRef(null)
  useEffect(() => {
    const olho = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      ref.current?.setAttribute('data-visto', '')
      olho.disconnect()
    }, { threshold: 0.12 })
    olho.observe(ref.current)
    return () => olho.disconnect()
  }, [])
  return <Marca ref={ref} className={`surge ${className}`} {...resto} />
}
