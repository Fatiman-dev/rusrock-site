import { motion } from "framer-motion";

export default function AlbumCard({ album }) {
  return (
    <motion.div
      className="bg-gray-800 rounded-2xl shadow-lg p-4 hover:bg-gray-700 transition"
      whileHover={{ scale: 1.05 }}
    >
      <img
        src={album.cover || "https://via.placeholder.com/200"}
        alt={album.title}
        className="rounded-xl mb-3"
      />
      <h3 className="text-xl font-bold text-red-400">{album.title}</h3>
      <p className="text-gray-300">{album.artist}</p>
      <p className="text-sm text-gray-500 mt-2">{album.description}</p>
    </motion.div>
  );
}
