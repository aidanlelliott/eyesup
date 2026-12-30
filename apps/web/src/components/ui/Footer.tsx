import { FaGithub, FaLinkedin } from "react-icons/fa6";

export function Footer() {
  return (
    <footer className="mt-auto select-none">made by <a href="https://aidanlelliott.dev" className="text-3 hover:text-2-2 transition-colors">aidan lelliott</a> · <a href="https://github.com/aidanlelliott" target="_blank" rel="noopener noreferrer"><FaGithub className="inline h-5 w-5 align-text-bottom"/></a> · <a href="https://www.linkedin.com/in/aidan-lelliott-cts-anp-7aa4172bb/" target="_blank" rel="noopener noreferrer"><FaLinkedin className="inline h-5 w-5 align-text-bottom"/></a></footer>
  );
}
