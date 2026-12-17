import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  HandHeart,
  Truck,
  Utensils,
  Clock,
  MapPin,
  Leaf,
  Users,
  PackageCheck
} from "lucide-react";

export default function Home() {
  return (
    <div>
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-dot"></span>
              LESS WASTE. MORE GOOD.
            </div>

            <h1>
              Good food<br />
              should never<br />
              <span>go to waste.</span>
            </h1>

            <p className="hero-description">
              We connect surplus food with the people who need it.
              A simple way for businesses, communities and volunteers
              to make a meaningful difference.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="primary-button">
                Join the movement <ArrowUpRight size={18} />
              </Link>
              <a href="#how-it-works" className="text-button">
                Discover how <ArrowRight size={17} />
              </a>
            </div>

            <div className="hero-note">
              <div className="avatar-stack">
                <span>D</span>
                <span>N</span>
                <span>V</span>
              </div>
              <p><strong>One community.</strong> A thousand possibilities.</p>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image">
              <div className="image-overlay"></div>
              <div className="floating-card">
                <div className="floating-icon"><Heart size={19} /></div>
                <div>
                  <strong>Share a meal</strong>
                  <p>Spread a little kindness.</p>
                </div>
              </div>
              <div className="hero-image-label">
                <span>01 / A BETTER WAY FORWARD</span>
                <span><Leaf size={15} /> Sustainable living</span>
              </div>
            </div>
            <div className="hero-decoration">SHARE GOODNESS</div>
          </div>
        </section>

        <section className="impact-strip" id="impact">
          <div className="impact-intro">
            <span className="section-label">THE DIFFERENCE WE CAN MAKE</span>
            <h2>Small actions.<br />Big impact.</h2>
          </div>

          <div className="impact-item">
            <Utensils size={23} />
            <strong>More meals</strong>
            <span>Food reaching those in need</span>
          </div>

          <div className="impact-item">
            <Leaf size={23} />
            <strong>Less waste</strong>
            <span>Good food put to good use</span>
          </div>

          <div className="impact-item">
            <Users size={23} />
            <strong>Stronger communities</strong>
            <span>People working together</span>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span className="section-label">SIMPLE. THOUGHTFUL. EFFECTIVE.</span>
            <h2>Good food finds<br /><span>a good home.</span></h2>
            <p>Three simple steps can turn surplus food into someone's next meal.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-top">
                <span>01</span>
                <div className="step-icon"><PackageCheck size={25} /></div>
              </div>
              <h3>Share surplus</h3>
              <p>Restaurants, bakeries and other donors list their available surplus food on SharePlate.</p>
              <span className="step-tag">FOR DONORS</span>
            </div>

            <div className="step-card featured-step">
              <div className="step-top">
                <span>02</span>
                <div className="step-icon"><HandHeart size={25} /></div>
              </div>
              <h3>Claim what you need</h3>
              <p>Registered NGOs discover available donations and request food for their communities.</p>
              <span className="step-tag">FOR NGOs</span>
            </div>

            <div className="step-card">
              <div className="step-top">
                <span>03</span>
                <div className="step-icon"><Truck size={25} /></div>
              </div>
              <h3>Deliver with care</h3>
              <p>Volunteers help coordinate pickups and deliveries so food reaches the right people.</p>
              <span className="step-tag">FOR VOLUNTEERS</span>
            </div>
          </div>
        </section>

        <section className="mission-section" id="about">
          <div className="mission-visual">
            <div className="mission-image">
              <div className="mission-caption">
                <span>FOOD IS TOO GOOD TO WASTE</span>
              </div>
            </div>
          </div>

          <div className="mission-content">
            <span className="section-label">WHY SHAREPLATE EXISTS</span>
            <h2>A little more<br />sharing. A lot less<br /><span>wasting.</span></h2>
            <p>
              Every day, perfectly good food goes unused while many
              people struggle to access a nutritious meal. We believe
              technology can help bring these two realities closer together.
            </p>
            <p>
              SharePlate is built around one simple idea: when we work
              together, surplus food can become an opportunity to help.
            </p>
            <Link to="/register" className="primary-button">
              Be part of the change <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-decoration"><Leaf size={80} /></div>
          <span className="section-label">YOUR ACTION MATTERS</span>
          <h2>There's a place<br />for everyone at <span>our table.</span></h2>
          <p>Whether you have food to share, people to support or time to give, you can make a difference.</p>
          <Link to="/register" className="cta-button">
            Get started today <ArrowUpRight size={18} />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}