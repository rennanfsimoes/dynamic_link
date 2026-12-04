import { Link } from 'react-router-dom';
import { usePlans } from '../contexts';
import { PlanCard } from './plan-card';

export function LandingPage() {
  const { plans } = usePlans();

  return (
    <div className="min-h-screen bg-gray-50 w-full">
      {/* Hero Section */}
      <section className="bg-white py-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            Welcome to MyProduct
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus
            finibus, nisi at ultricies lacinia, lectus lorem posuere augue, vel
            egestas ligula justo in velit. Donec ut sem ac nulla blandit
            convallis a ac turpis.
          </p>
          <Link
            to="/login"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 transition"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* Plans Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Plano
          </h2>

          {plans[0] && <PlanCard plan={plans[0]} />}
        </div>
      </section>
    </div>
  );
}
