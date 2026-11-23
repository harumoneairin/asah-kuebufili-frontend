import { FaWhatsapp, FaTiktok } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";

export function Footer() {
    return (
    <footer id="contact" className="border-t border-black/10 bg-white px-6 pb-8 pt-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1280px]">
            <div className="grid gap-12 border-b border-black/10 pb-14 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
                <p className="font-serif text-3xl font-bold">Kue Bu Fili</p>
                <p className="mt-4 max-w-[300px] leading-7 text-black/55">Kue bolen, sus, pisang cokelat, roti ayam mayo, dan berbagai macam roti.</p>
            </div>
            <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/40">Jelajahi</p>
                <div className="mt-4 flex flex-col gap-3 text-sm font-semibold">
                <a href="#bakes">Semua Menu</a>
                <a href="https://maps.app.goo.gl/jJq61Y9PhBJYCiw7A">Kunjungi Toko Kami</a>
                </div>
            </div>
            <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/40">Sosial Media</p>
                <div className="mt-5 flex gap-3">
                <a href="https://www.instagram.com/kuebufili/" target="_blank" rel="noreferrer" className="social-button social-instagram" aria-label="Instagram"><FiInstagram /></a>
                <a href="https://www.tiktok.com/@kue_bufili" target="_blank" rel="noreferrer" className="social-button social-tiktok text-sm font-black" aria-label="TikTok"><FaTiktok/></a>
                <a href="https://wa.me/6281334072916" target="_blank" rel="noopener noreferrer" aria-label="Hubungi kami melalui WhatsApp" className="social-button social-whatsapp"><FaWhatsapp /></a>
                </div>
            </div>
            </div>
            <div className="flex flex-col gap-3 pt-7 text-xs text-black/40 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Kue Bu Fili. All rights reserved.</p>
            <div className="flex gap-5"><a href="#">Privacy</a><a href="#">Accessibility</a></div>
            </div>
        </div>
        </footer>
    );
}