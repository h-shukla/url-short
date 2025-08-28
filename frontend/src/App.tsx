import { useState } from "react";
import { Link, Copy, Check, Loader2, Globe } from "lucide-react";

interface ShortenResponse {
    url: string;
}

function App() {
    const [originalUrl, setOriginalUrl] = useState<string>("");
    const [shortUrl, setShortUrl] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [copied, setCopied] = useState<boolean>(false);

    // ✅ Utility: validate a URL
    const validateUrl = (url: string): string => {
        if (!url.trim()) return "Please enter a URL";
        try {
            new URL(url);
            return "";
        } catch {
            return "Please enter a valid URL (include http:// or https://)";
        }
    };

    // ✅ Utility: API call to backend
    const shortenUrl = async (originalUrl: string): Promise<string> => {
        const response = await fetch("http://localhost:3000/shorten", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ originalUrl }),
        });

        const data: ShortenResponse = await response.json();

        if (!response.ok) {
            throw new Error((data as any).message || "Failed to shorten URL");
        }

        return `http://localhost:3000/${data.url}`;
    };

    // ✅ Main handler: orchestration only
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const validationError = validateUrl(originalUrl);
        if (validationError) {
            setError(validationError);
            return;
        }

        setIsLoading(true);
        setError("");
        setShortUrl("");

        try {
            const newShortUrl = await shortenUrl(originalUrl);
            setShortUrl(newShortUrl);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    // ✅ Copy to clipboard
    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(shortUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Failed to copy to clipboard");
        }
    };

    // ✅ Reset for new URL
    const handleNewUrl = () => {
        setOriginalUrl("");
        setShortUrl("");
        setError("");
        setCopied(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-indigo-600 rounded-full">
                            <Link className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        URL Shortener
                    </h1>
                    <p className="text-gray-600">
                        Transform your long URLs into short, shareable links
                    </p>
                </div>

                {/* Main Card */}
                <div className="bg-white shadow-xl rounded-lg p-6">
                    {!shortUrl ? (
                        /* Input Form */
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="url"
                                    className="block text-sm font-medium text-gray-700 mb-2"
                                >
                                    Enter your URL
                                </label>
                                <div className="relative">
                                    <Globe className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                    <input
                                        id="url"
                                        type="text"
                                        value={originalUrl}
                                        onChange={(e) =>
                                            setOriginalUrl(e.target.value)
                                        }
                                        placeholder="https://example.com/very-long-url"
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-600 text-sm">
                                        {error}
                                    </p>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Shortening...
                                    </>
                                ) : (
                                    "Shorten URL"
                                )}
                            </button>
                        </form>
                    ) : (
                        /* Result Display */
                        <div className="space-y-4">
                            <div className="text-center">
                                <div className="p-3 bg-green-100 rounded-full w-fit mx-auto mb-3">
                                    <Check className="w-6 h-6 text-green-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                    URL Shortened Successfully!
                                </h3>
                                <p className="text-gray-600 text-sm">
                                    Your new short URL is ready to use
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Original URL
                                    </label>
                                    <div className="p-3 bg-gray-50 rounded-lg border">
                                        <p className="text-sm text-gray-600 break-all">
                                            {originalUrl}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Short URL
                                    </label>
                                    <div className="flex items-center space-x-2">
                                        <div className="flex-1 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                                            <p className="text-sm font-mono text-indigo-700 break-all">
                                                {shortUrl}
                                            </p>
                                        </div>
                                        <button
                                            onClick={copyToClipboard}
                                            className="p-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex-shrink-0"
                                            title="Copy to clipboard"
                                        >
                                            {copied ? (
                                                <Check className="w-4 h-4" />
                                            ) : (
                                                <Copy className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                    {copied && (
                                        <p className="text-green-600 text-xs mt-1">
                                            Copied to clipboard!
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleNewUrl}
                                className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                            >
                                Shorten Another URL
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-gray-500 text-sm">
                        Built with React, TypeScript & Tailwind CSS
                    </p>
                </div>
            </div>
        </div>
    );
}

export default App;
