import { useLocation } from 'react-router-dom';

const StaticPages = () => {
  const { pathname } = useLocation();

  let title = 'ShopSphere Page';
  let content = null;

  if (pathname.includes('/about')) {
    title = 'About ShopSphere';
    content = (
      <div className="space-y-6 text-gray-600 leading-relaxed">
        <p>Welcome to **ShopSphere**, the next-generation e-commerce platform designed for reliability, performance, and seamless user experiences.</p>
        <p>Our mission is to empower customers with a curation of high-quality products, instant secure payments, and fast order shipping. Every listing on ShopSphere is sourced directly from trusted warehouses and backed by strict quality audits.</p>
      </div>
    );
  } else if (pathname.includes('/privacy')) {
    title = 'Privacy Policy';
    content = (
      <div className="space-y-6 text-gray-600 leading-relaxed">
        <p>This privacy policy outlines how ShopSphere collects, uses, and safeguards customer personal details and checkout data.</p>
        <p>We do not sell user data to third parties. Access tokens and checkout sessions are encrypted using secure cryptographic algorithms. Payment transactions are processed directly by certified integration gateways like Razorpay.</p>
      </div>
    );
  } else if (pathname.includes('/terms')) {
    title = 'Terms & Conditions';
    content = (
      <div className="space-y-6 text-gray-600 leading-relaxed">
        <p>By using the ShopSphere storefront and checkout portal, you agree to comply with standard operations and payment protocols.</p>
        <p>All items in stock are shipped within 2-3 business days. Coupons cannot be stacked unless specified, and orders can be cancelled before confirmation status.</p>
      </div>
    );
  } else if (pathname.includes('/faq')) {
    title = 'Frequently Asked Questions (FAQ)';
    content = (
      <div className="space-y-8">
        <div>
          <h3 className="font-bold text-gray-900 mb-2">How fast do orders ship?</h3>
          <p className="text-gray-600 text-sm">Most orders leave our central warehouses within 24 hours of successful checkout validation.</p>
        </div>
        <div>
          <h3 className="font-bold text-gray-900 mb-2">How do I verify return eligibility?</h3>
          <p className="text-gray-600 text-sm">Products in original tags can be returned within 7 days. Return tickets are created via the Support center.</p>
        </div>
      </div>
    );
  } else if (pathname.includes('/contact')) {
    title = 'Contact Us';
    content = (
      <div className="space-y-6 text-gray-600 leading-relaxed">
        <p>Need custom support or wholesale inquiries? Write to us:</p>
        <p className="font-semibold text-black">Email: support@shopsphere.com</p>
        <p className="font-semibold text-black">Phone: +91 98765 43210</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 bg-white text-gray-900">
      <h1 className="text-4xl font-extrabold mb-8 tracking-tight border-b pb-4">{title}</h1>
      {content}
    </div>
  );
};

export default StaticPages;
