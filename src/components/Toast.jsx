export default function Toast({ msg, type }) {
  const border = type === 'error' ? 'border-red-500' : 'border-khray'
  return (
    <div className={`fixed bottom-6 right-6 z-[300] px-5 py-3.5 rounded-lg bg-dark-800 border ${border} shadow-2xl text-sm text-gray-100 animate-slide-in`}>
      {msg}
      <style>{`@keyframes slideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}.animate-slide-in{animation:slideIn .3s ease}`}</style>
    </div>
  )
}
