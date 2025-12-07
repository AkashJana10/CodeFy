import React from "react";
import {
  Crown,
  Trophy,
  Users,
  MessageSquare,
  Building,
  Briefcase,
  Shield,
  FileText,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Sparkles,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-800 border-t border-gray-700 mt-12">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-lg text-white">CodeFy</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Level up your coding skills and quickly land a job.
            </p>
          </div>

          {/* Product Section */}
          <div>
            <h4 className="font-semibold text-white mb-4">Product</h4>
            <ul className="space-y-2 text-gray-400">
              <li className="hover:text-white cursor-pointer transition-colors">
                Premium
              </li>
              <li className="hover:text-white cursor-pointer transition-colors">
                Contest
              </li>
              <li className="hover:text-white cursor-pointer transition-colors">
                Virtual
              </li>
              <li className="hover:text-white cursor-pointer transition-colors">
                Discuss
              </li>
            </ul>
          </div>

          {/* Company Section */}
          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-gray-400">
              <li className="hover:text-white cursor-pointer transition-colors">
                About
              </li>
              <li className="hover:text-white cursor-pointer transition-colors">
                Careers
              </li>
              <li className="hover:text-white cursor-pointer transition-colors">
                Privacy
              </li>
              <li className="hover:text-white cursor-pointer transition-colors">
                Terms
              </li>
            </ul>
          </div>

          {/* Connect Section */}
          <div>
            <h4 className="font-semibold text-white mb-4">Connect</h4>
            <div className="flex space-x-4">
              <Github className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Linkedin className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Twitter className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Facebook className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />© 2024 CodeFy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
