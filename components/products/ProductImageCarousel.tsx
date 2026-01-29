"use client"
import { useState } from "react"

export default function ProductImageCarousel({ images, productId }: { images: {id:number, imageUrl:string}[], productId: string }) {
  const [current, setCurrent] = useState(0)
  if (!images || images.length === 0) return null
  return (
    <div className="w-full flex flex-col items-center">
      <a href={`/products/${productId}/image/${images[current].id}`}
         className="block mb-2"
         style={{ maxWidth: 400, maxHeight: 400 }}>
        <img
          src={images[current].imageUrl}
          alt={`Product image ${current+1}`}
          className="rounded-lg object-contain border shadow"
          style={{ width: 400, height: 400, objectFit: 'contain', background: '#fff' }}
        />
      </a>
      <div className="flex gap-2 mt-2">
        {images.map((img, idx) => (
          <button
            key={img.id}
            className={`w-4 h-4 rounded-full border-2 ${idx === current ? 'border-blue-600 bg-blue-400' : 'border-gray-300 bg-gray-200'}`}
            style={{ outline: 'none' }}
            onClick={() => setCurrent(idx)}
            aria-label={`Show image ${idx+1}`}
          />
        ))}
      </div>
    </div>
  )
}
