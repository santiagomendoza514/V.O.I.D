import Header from "@/components/layout/Header";
import Hero from "@/components/layout/Hero";
import CategoryCards from "@/components/CategoryCards"; 
import Footer from "@/components/layout/Footer";
import Preloader from "@/components/intro/Preloader";


export default function HomePage() {
  return (

    <div>
      {/* Solo en la home. Con el modo espera activo, el middleware manda todas
          las visitas a /pronto y esta página no se ve. */}
      <Preloader />
      <Header />
      <Hero />
      <CategoryCards />
      <Footer />
      
      
      {/*<div className="h-screen bg-gray-100 relative z-10">
        <h2 className="text-center text-3xl pt-12 text-black">Más Contenido Aquí</h2>
      </div>*/}
    </div>
  );
}