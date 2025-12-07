import { Github, Linkedin } from "lucide-react";

const SocialLinksForm = ({ formData, onChange }) => {
  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
      <h2 className="text-xl font-bold text-white mb-6">Social Links</h2>
      
      <div className="space-y-4">
        {/* GitHub */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <div className="flex items-center space-x-2">
              <Github className="w-4 h-4" />
              <span>GitHub Profile</span>
            </div>
          </label>
          <input
            type="url"
            name="github"
            value={formData.github}
            onChange={onChange}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
            placeholder="https://github.com/yourusername"
          />
        </div>

        {/* LinkedIn */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <div className="flex items-center space-x-2">
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn Profile</span>
            </div>
          </label>
          <input
            type="url"
            name="linkedin"
            value={formData.linkedin}
            onChange={onChange}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
            placeholder="https://linkedin.com/in/yourprofile"
          />
        </div>

        {/* Help Text */}
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-sm text-gray-400">
            Add your social profiles to help others connect with you. These links will be visible on your public profile.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SocialLinksForm;