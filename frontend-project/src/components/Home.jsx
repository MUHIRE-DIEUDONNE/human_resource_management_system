import { Link } from "react-router-dom";
import {
  Hammer,
  Building2,
  Truck,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Package,
} from "lucide-react";

function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">

      {/* ================= HEADER ================= */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">

          <h1 className="text-xl font-bold text-blue-700">
            DBA Enterprise Ltd
          </h1>

          <nav className="hidden md:flex gap-6 text-gray-600 font-medium">
            <a href="#services" className="hover:text-blue-600">Services</a>
            <a href="#about" className="hover:text-blue-600">About</a>
            <a href="#products" className="hover:text-blue-600">Products</a>
            <a href="#contact" className="hover:text-blue-600">Contact</a>
          </nav>

          <div className="flex gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Create Account
            </Link>
          </div>

        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="bg-gradient-to-r from-blue-900 to-blue-600 text-white py-24 px-4">
        <div className="max-w-5xl mx-auto text-center">

          <h2 className="text-4xl md:text-5xl font-bold">
            DBA Enterprise Company Ltd
          </h2>

          <p className="mt-4 text-lg text-blue-100">
            Your trusted supplier of construction materials, building tools,
            cement, steel, roofing sheets, and hardware solutions in Kigali, Rwanda.
          </p>

          <div className="mt-6 flex justify-center gap-4">
            <a
              href="#products"
              className="px-6 py-3 bg-white text-blue-700 font-semibold rounded-lg hover:bg-gray-100"
            >
              View Products
            </a>

            <a
              href="#contact"
              className="px-6 py-3 border border-white rounded-lg hover:bg-white hover:text-blue-700"
            >
              Contact Us
            </a>
          </div>

        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section id="services" className="py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">

          <h3 className="text-3xl font-bold mb-10">Our Services</h3>

          <div className="grid md:grid-cols-4 gap-6">

            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg">
              <Hammer className="mx-auto text-blue-600" size={32} />
              <h4 className="font-semibold mt-3">Building Materials</h4>
              <p className="text-sm text-gray-500">Cement, sand, steel & more</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg">
              <Package className="mx-auto text-blue-600" size={32} />
              <h4 className="font-semibold mt-3">Hardware Supply</h4>
              <p className="text-sm text-gray-500">Tools & construction equipment</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg">
              <Truck className="mx-auto text-blue-600" size={32} />
              <h4 className="font-semibold mt-3">Delivery</h4>
              <p className="text-sm text-gray-500">Fast delivery across Kigali</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg">
              <ShieldCheck className="mx-auto text-blue-600" size={32} />
              <h4 className="font-semibold mt-3">Quality Guarantee</h4>
              <p className="text-sm text-gray-500">Trusted and certified materials</p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section id="about" className="bg-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">

          <h3 className="text-3xl font-bold">About DBA Enterprise</h3>

          <p className="mt-4 text-gray-600">
            DBA Enterprise Company Ltd is a Kigali-based construction supply company
            specializing in high-quality building materials and hardware tools.
            We support contractors, engineers, and builders across Rwanda
            with reliable and affordable products.
          </p>

        </div>
      </section>

      {/* ================= PRODUCTS ================= */}
      <section id="products" className="py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">

          <h3 className="text-3xl font-bold mb-10">Popular Products</h3>

          <div className="grid md:grid-cols-3 gap-6">

            {[
              "Cement Bags",
              "Steel Rods",
              "Roofing Sheets",
              "Tiles",
              "Construction Tools",
              "Paint Materials",
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
              >
                <h4 className="font-semibold text-lg">{item}</h4>
                <p className="text-sm text-gray-500 mt-2">
                  High quality construction material available
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section id="contact" className="bg-blue-700 text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">

          <h3 className="text-3xl font-bold">Contact Us</h3>

          <p className="mt-3 text-blue-100">
            Visit us or contact us for construction material supply
          </p>

          <div className="mt-6 flex flex-col md:flex-row justify-center gap-6">

            <div className="flex items-center gap-2">
              <MapPin />
              <span>Kigali City, Rwanda</span>
            </div>

            <div className="flex items-center gap-2">
              <Phone />
              <span>+250 7XX XXX XXX</span>
            </div>

            <div className="flex items-center gap-2">
              <Mail />
              <span>info@dbaenterprise.rw</span>
            </div>

          </div>

        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-gray-900 text-white text-center py-6">
        © {new Date().getFullYear()} DBA Enterprise Company Ltd - Kigali Rwanda
      </footer>

    </div>
  );
}

export default Home;