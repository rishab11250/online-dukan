import Link from "next/link";

export default function Footer() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Online Dukan";
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="text-base font-bold text-slate-900">{storeName}</h3>
          <p className="mt-2 text-sm text-slate-600">
            Everyday essentials, electronics, fashion, and home goods delivered Cash on Delivery.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Shop</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li><Link href="/products" className="hover:text-slate-900">All Products</Link></li>
            <li><Link href="/categories" className="hover:text-slate-900">Categories</Link></li>
            <li><Link href="/cart" className="hover:text-slate-900">Shopping Cart</Link></li>
            <li><Link href="/wishlist" className="hover:text-slate-900">Wishlist</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Account</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li><Link href="/orders" className="hover:text-slate-900">My Orders</Link></li>
            <li><Link href="/account" className="hover:text-slate-900">Profile</Link></li>
            <li><Link href="/login" className="hover:text-slate-900">Login</Link></li>
            <li><Link href="/register" className="hover:text-slate-900">Register</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Info</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li><Link href="/about" className="hover:text-slate-900">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-slate-900">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-slate-900">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {storeName}. All rights reserved.
      </div>
    </footer>
  );
}
