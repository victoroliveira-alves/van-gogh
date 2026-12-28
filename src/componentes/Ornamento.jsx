export default function Ornamento({ className = '' }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-5 text-[0.7rem] text-dourado/85 ${className}`}>
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-dourado/55" />
      ◆
      <span className="h-px flex-1 bg-linear-to-l from-transparent to-dourado/55" />
    </div>
  )
}
