import PageHeader from '../components/PageHeader';
import ContactSection from '../components/ContactSection';

export default function Contact() {
    return (
        <>
            <PageHeader
                eyebrow="Get In Touch"
                title="Contact Solvency Inc."
                subtitle="Connect directly with our Sterling, VA headquarters or regional delivery hubs."
                bgClass="contact-bg"
            />
            <ContactSection showHeading={false} />
        </>
    );
}
