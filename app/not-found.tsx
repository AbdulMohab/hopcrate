import Link from 'next/link';
import Logo from '@/components/Logo';
export default function NotFound() { return <main className="page lost"><Link className="brand" href="/" aria-label="Hopcrate, home"><Logo /></Link><h1>This one got away.</h1><p>That page or tracking code does not exist. Demo bookings are removed after 30 days.</p><div className="row"><Link className="btn" href="/">Go home</Link><Link className="btn line" href="/track">Try another code</Link></div></main>; }
