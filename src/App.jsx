import {
  Header,
  HeroSection,
  FeaturedProducts,
  LocationSections,
  Footer,
} from './components/customer';

function App() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#fffdf7] text-[#201d18]">
      <Header />

        <main>
          <HeroSection />
          <FeaturedProducts />
          <LocationSections />
        </main>

      <Footer />

    </div>
  );
}

export default App;