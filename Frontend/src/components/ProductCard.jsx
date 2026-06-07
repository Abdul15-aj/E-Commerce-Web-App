export default function ProductCard({ product, onAddToCart }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition duration-200 flex flex-col">
      {/* Product Image Holder */}
      <div className="h-48 bg-slate-100 relative overflow-hidden">
        {product.image_url ? (
          <img 
            src={product.image_url} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-50 text-sm italic">
            No Image Available
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">{product.name}</h3>
          <p className="text-slate-500 text-sm line-clamp-2 mb-4">{product.description}</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xl font-extrabold text-slate-900">${parseFloat(product.price).toFixed(2)}</span>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
              product.stock_quantity > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
            }`}>
              {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of Stock'}
            </span>
          </div>

          <button
            onClick={() => onAddToCart(product)}
            disabled={product.stock_quantity <= 0}
            className={`w-full font-medium py-2 px-4 rounded-md transition duration-200 flex items-center justify-center gap-2 ${
              product.stock_quantity > 0
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            🛒 {product.stock_quantity > 0 ? 'Add to Cart' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  );
}