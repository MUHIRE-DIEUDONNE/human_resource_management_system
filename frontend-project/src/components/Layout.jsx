import Navbar from "./Navbar";

function Layout({ children }) {
  return (
    <>
      <Navbar />

      {/* IMPORTANT FIX:
          pt-20 = pushes content below fixed navbar */}
      <div className="pt-20 min-h-screen bg-slate-100">
        {children}
      </div>
    </>
  );
}

export default Layout;