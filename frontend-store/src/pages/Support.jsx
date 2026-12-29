import { useState } from 'react';
import { FiMail, FiMessageSquare, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Support = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!subject || !message) {
      toast.error('Subject and message details are required.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      toast.success('Your message has been received. Support ticket created.');
      setSubject('');
      setMessage('');
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 bg-white text-gray-900">
      <div className="bg-gray-50 border border-gray-100 rounded-3xl p-8 sm:p-10 shadow-sm">
        <h1 className="text-3xl font-extrabold flex items-center gap-2 mb-2">
          <FiMessageSquare className="text-indigo-500" /> Customer Support
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Submit a ticket to our customer support representatives and we'll reply to your account email address.
        </p>
        <form onSubmit={handleSupportSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject / Order ID</label>
            <div className="relative">
              <input
                type="text"
                placeholder="How can we help you?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
              <FiMail className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Describe your issue</label>
            <textarea
              rows="6"
              placeholder="Provide order codes or items descriptions if applicable"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-black resize-none"
              required
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white hover:bg-gray-800 font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
          >
            <FiSend /> {loading ? 'Submitting ticket...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Support;
