import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function UploadAnalyze() {
	const navigate = useNavigate();
	const fileInputRef = useRef(null);

	// Handler for live photo/video
	const handleLivePhotoVideo = () => {
		// Placeholder: open camera (if supported)
		if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
			alert('Camera access would be implemented here.');
			// You can implement camera modal or redirect to live camera page
			// navigate('/live-camera');
		} else {
			alert('Camera not supported on this device/browser.');
		}
	};

	// Handler for upload
	const handleUpload = () => {
		if (fileInputRef.current) {
			fileInputRef.current.click();
		}
	};

	const handleFileChange = (e) => {
		const file = e.target.files[0];
		if (file) {
			alert(`Selected file: ${file.name}`);
			// TODO: process file (send to backend or analyze)
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 pb-24">
			{/* Header */}
			<div className="gradient-secondary text-white px-6 py-16 text-center">
				<motion.h1 
					className="text-3xl font-bold mb-3"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
				>
					Upload & Analyze
				</motion.h1>
				<motion.p 
					className="text-secondary-100"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
				>
					Get instant feedback on your Tadasana pose
				</motion.p>
			</div>
			<div className="px-6 pb-32">
				{/* Take Live Photo/Video Button */}
				<div className="flex flex-col items-center gap-6 mt-[-48px]">
					<button
						className="w-full max-w-md bg-orange-400 hover:bg-orange-500 text-white rounded-2xl py-8 shadow-lg flex flex-col items-center justify-center mb-4"
						onClick={handleLivePhotoVideo}
					>
						<span className="text-4xl mb-2">
							<i className="fas fa-camera"></i>
						</span>
						<span className="font-semibold text-xl">Take Live Photo/Video</span>
						<span className="text-sm mt-1">Capture directly with camera</span>
					</button>

					{/* Upload Photo/Video Button */}
					<button
						className="w-full max-w-md bg-blue-500 hover:bg-blue-600 text-white rounded-2xl py-8 shadow-lg flex flex-col items-center justify-center mb-4"
						onClick={handleUpload}
					>
						<span className="text-4xl mb-2">
							<i className="fas fa-upload"></i>
						</span>
						<span className="font-semibold text-xl">Upload Photo/Video</span>
						<span className="text-sm mt-1">From your gallery</span>
					</button>
					<input
						ref={fileInputRef}
						type="file"
						accept="image/*,video/*"
						className="hidden"
						onChange={handleFileChange}
					/>

					{/* Perfect Shot Tips Card */}
					<div className="w-full max-w-md bg-white rounded-2xl shadow-md p-6 mt-2">
						<div className="flex items-center mb-2">
							<span className="text-xl mr-2">
								<i className="fas fa-camera"></i>
							</span>
							<span className="font-semibold text-lg">Perfect Shot Tips</span>
						</div>
						<ul className="list-disc ml-6 text-gray-700">
							<li>Ensure your whole body is visible in frame</li>
						</ul>
					</div>
				</div>
			</div>

			{/* Bottom Navigation */}
			<div className="fixed bottom-0 left-0 w-full bg-white shadow-lg flex justify-around py-3 z-10">
				<button
					className="flex flex-col items-center text-gray-500 hover:text-green-600"
					onClick={() => navigate('/learn-tadasana')}
				>
					<span className="text-xl mb-1">
						<i className="fas fa-book-open"></i>
					</span>
					<span className="text-xs">Learn Tadasana</span>
				</button>
				<button
					className="flex flex-col items-center text-gray-500 hover:text-green-600"
					onClick={() => navigate('/live-practice')}
				>
					<span className="text-xl mb-1">
						<i className="fas fa-camera"></i>
					</span>
					<span className="text-xs">Live Practice</span>
				</button>
				<button
					className="flex flex-col items-center text-green-600"
					onClick={() => navigate('/upload-analyze')}
				>
					<span className="text-xl mb-1">
						<i className="fas fa-upload"></i>
					</span>
					<span className="text-xs font-semibold">Upload & Analyze</span>
				</button>
			</div>
		</div>
	);
}
