import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Wedding from './pages/Wedding';
import WeddingSubpage from './pages/WeddingSubpage';
import Events from './pages/Events';
import Venues from './pages/Venues';
import Proposals from './pages/Proposals';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import DetailView from './pages/DetailView';
import ThankYou from './pages/ThankYou';
import Legal from './pages/Legal';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/wedding" element={<Wedding />} />
          <Route path="/wedding/:weddingType" element={<WeddingSubpage />} />
          <Route path="/proposals" element={<Proposals />} />
          <Route path="/events" element={<Events />} />
          <Route path="/venues" element={<Venues />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/details/:id" element={<DetailView />} />
          <Route path="/privacy" element={<Legal doc="privacy" />} />
          <Route path="/terms" element={<Legal doc="terms" />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
