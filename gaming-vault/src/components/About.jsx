import React from 'react';

const About = () => {
  return (
    <div style={{ paddingTop: '100px' }}>
      <div className="container" style={{ padding: '2rem' }}>
        <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>About Gaming Vault</h1>

        <div style={{
          display: 'grid',
          gap: '2rem'
        }}>
          {/* Mission */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)',
            padding: '2rem'
          }}>
            <h2 style={{ marginBottom: '1rem', color: 'var(--accent-primary)' }}>Our Mission</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
              Gaming Vault is dedicated to providing gamers with the best collection of games, 
              competitive pricing, and an exceptional shopping experience. We believe in making 
              gaming accessible to everyone by offering both free and premium titles with fair pricing.
            </p>
          </div>

          {/* Vision */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)',
            padding: '2rem'
          }}>
            <h2 style={{ marginBottom: '1rem', color: 'var(--accent-primary)' }}>Our Vision</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
              We envision a world where gamers can easily discover, purchase, and manage their favorite games 
              in one unified platform. With our innovative features like community reviews, smart recommendations, 
              and seasonal discounts, we're revolutionizing how people experience gaming.
            </p>
          </div>

          {/* Features */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)',
            padding: '2rem'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Why Choose Us?</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1.5rem'
            }}>
              {[
                { title: 'Wide Selection', desc: 'Thousands of games from indie to AAA titles' },
                { title: 'Great Prices', desc: 'Competitive pricing with frequent discounts' },
                { title: 'Community Reviews', desc: 'Read and write reviews from real gamers' },
                { title: 'Easy Management', desc: 'Organize and manage your game library' },
                { title: 'Instant Access', desc: 'Download and play games immediately' },
                { title: '24/7 Support', desc: 'Our team is always ready to help' }
              ].map((item, index) => (
                <div key={index} style={{
                  background: 'var(--bg-tertiary)',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)'
                }}>
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>✨ {item.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Team */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)',
            padding: '2rem'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Meet Our Team</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', marginBottom: '1.5rem' }}>
              Gaming Vault was founded by a passionate team of gamers and developers who wanted to create 
              the perfect platform for game enthusiasts. We're committed to continuous improvement and 
              listening to our community.
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem'
            }}>
              {['Founder & CEO', 'CTO', 'VP Marketing', 'Lead Developer'].map((role, i) => (
                <div key={i} style={{
                  background: 'var(--bg-tertiary)',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: 'var(--accent-primary)',
                    margin: '0 auto 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem'
                  }}>
                    👤
                  </div>
                  <p style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>John Doe {i + 1}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)',
            padding: '2rem',
            textAlign: 'center'
          }}>
            <h2 style={{ marginBottom: '1rem', color: 'var(--accent-primary)' }}>Get in Touch</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Have questions or suggestions? We'd love to hear from you!
            </p>
            <a href="mailto:contact@gamingvault.com" style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              background: 'var(--gradient-main)',
              border: 'none',
              color: 'white',
              borderRadius: '6px',
              textDecoration: 'none',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'transform 0.2s'
            }}>
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
