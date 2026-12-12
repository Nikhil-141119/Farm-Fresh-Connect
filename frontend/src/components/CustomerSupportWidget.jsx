import { useState, useEffect } from 'react';
import { supportApi } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Headphones,
  X,
  MessageSquare,
  HelpCircle,
  Send,
  CheckCircle2,
  Clock,
  PhoneCall,
  Search,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Sparkles
} from 'lucide-react';

export default function CustomerSupportWidget() {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('faqs'); // 'faqs' | 'ticket' | 'chat'

  // FAQs state
  const [faqs, setFaqs] = useState([]);
  const [faqSearch, setFaqSearch] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  // New Ticket state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Order Issue');
  const [orderId, setOrderId] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(null);

  // Tickets & Chat state
  const [myTickets, setMyTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [chatReply, setChatReply] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // Pre-fill user data
  useEffect(() => {
    if (currentUser) {
      if (currentUser.fullname) setName(currentUser.fullname);
      if (currentUser.email) setEmail(currentUser.email);
    }
  }, [currentUser]);

  // Load FAQs
  useEffect(() => {
    async function loadFaqs() {
      try {
        const res = await supportApi.getFAQs();
        if (res?.faqs) setFaqs(res.faqs);
      } catch (err) {
        console.warn('Failed to load FAQs:', err.message);
      }
    }
    loadFaqs();
  }, []);

  // Load My Tickets when chat tab is opened
  const loadMyTickets = async () => {
    try {
      const emailToUse = email || currentUser?.email;
      const res = await supportApi.getMyTickets(emailToUse);
      if (res?.tickets) {
        setMyTickets(res.tickets);
        if (res.tickets.length > 0 && !selectedTicket) {
          setSelectedTicket(res.tickets[0]);
        }
      }
    } catch (err) {
      console.warn('Failed to load tickets:', err.message);
    }
  };

  useEffect(() => {
    if (activeTab === 'chat' && isOpen) {
      loadMyTickets();
    }
  }, [activeTab, isOpen]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;

    setSubmitting(true);
    try {
      const payload = {
        name,
        email,
        category,
        orderId,
        subject,
        message,
        priority: 'Normal'
      };
      const res = await supportApi.createTicket(payload);
      if (res?.ticket) {
        setTicketSuccess(res.ticket);
        setSelectedTicket(res.ticket);
        setMyTickets((prev) => [res.ticket, ...prev]);
        setSubject('');
        setMessage('');
      }
    } catch (err) {
      alert(err.message || 'Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!chatReply.trim() || !selectedTicket) return;

    setSendingReply(true);
    try {
      const res = await supportApi.replyTicket(selectedTicket.ticketId, {
        message: chatReply,
        senderName: name || currentUser?.fullname || 'Customer'
      });
      if (res?.ticket) {
        setSelectedTicket(res.ticket);
        setMyTickets((prev) =>
          prev.map((t) => (t.ticketId === res.ticket.ticketId ? res.ticket : t))
        );
        setChatReply('');
      }
    } catch (err) {
      alert(err.message || 'Failed to send message');
    } finally {
      setSendingReply(false);
    }
  };

  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.category.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <>
      {/* Floating Launcher Button */}
      <div
        className="support-widget-launcher"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
            color: 'white',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(22, 163, 74, 0.4)',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative'
          }}
          title="Farm Customer Support"
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          {isOpen ? <X size={24} /> : <Headphones size={24} />}
          <span
            style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#22c55e',
              border: '2px solid white'
            }}
          />
        </button>
      </div>

      {/* Support Hub Modal / Flyout */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '24px',
            width: 'min(420px, calc(100vw - 32px))',
            height: 'min(620px, calc(100vh - 120px))',
            background: 'var(--bg-card)',
            color: 'var(--text-main)',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.25)',
            border: '1px solid var(--border-subtle)',
            zIndex: 1050,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'fadeIn 0.25s ease forwards'
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #15803d 0%, #166534 100%)',
              color: 'white',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Headphones size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: 'white' }}>
                  FarmFresh Care
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.725rem', opacity: 0.9 }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#4ade80' }} />
                  Live Concierge Online
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              style={{ color: 'white', opacity: 0.8 }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div
            style={{
              display: 'flex',
              background: 'var(--bg-card-subtle)',
              padding: '6px',
              borderBottom: '1px solid var(--border-subtle)',
              gap: '4px'
            }}
          >
            <button
              onClick={() => setActiveTab('faqs')}
              style={{
                flex: 1,
                padding: '8px 4px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                background: activeTab === 'faqs' ? 'var(--bg-card)' : 'transparent',
                color: activeTab === 'faqs' ? '#16a34a' : 'var(--text-muted)',
                boxShadow: activeTab === 'faqs' ? 'var(--shadow-sm)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px'
              }}
            >
              <HelpCircle size={14} /> Instant FAQs
            </button>
            <button
              onClick={() => setActiveTab('ticket')}
              style={{
                flex: 1,
                padding: '8px 4px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                background: activeTab === 'ticket' ? 'var(--bg-card)' : 'transparent',
                color: activeTab === 'ticket' ? '#16a34a' : 'var(--text-muted)',
                boxShadow: activeTab === 'ticket' ? 'var(--shadow-sm)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px'
              }}
            >
              <MessageSquare size={14} /> Raise Ticket
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              style={{
                flex: 1,
                padding: '8px 4px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                background: activeTab === 'chat' ? 'var(--bg-card)' : 'transparent',
                color: activeTab === 'chat' ? '#16a34a' : 'var(--text-muted)',
                boxShadow: activeTab === 'chat' ? 'var(--shadow-sm)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px'
              }}
            >
              <Clock size={14} /> My Tickets
            </button>
          </div>

          {/* Tab Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
            {/* TAB 1: FAQs */}
            {activeTab === 'faqs' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Search */}
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search answers (delivery, refunds, organic)..."
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '36px', fontSize: '0.85rem' }}
                  />
                </div>

                {/* FAQ List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {filteredFaqs.map((faq) => {
                    const isExpanded = expandedFaq === faq.id;
                    return (
                      <div
                        key={faq.id}
                        style={{
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          background: 'var(--bg-card-subtle)'
                        }}
                      >
                        <button
                          onClick={() => setExpandedFaq(isExpanded ? null : faq.id)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            color: 'var(--text-main)'
                          }}
                        >
                          <span>{faq.question}</span>
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        {isExpanded && (
                          <div
                            style={{
                              padding: '0 14px 12px',
                              fontSize: '0.825rem',
                              color: 'var(--text-muted)',
                              lineHeight: 1.5,
                              borderTop: '1px solid var(--border-subtle)',
                              paddingTop: '8px'
                            }}
                          >
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Direct Helpline card */}
                <div
                  style={{
                    marginTop: 'auto',
                    padding: '12px',
                    borderRadius: '14px',
                    background: 'rgba(34, 197, 94, 0.1)',
                    border: '1px solid rgba(34, 197, 94, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#16a34a',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <PhoneCall size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      Need Immediate Help?
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 600 }}>
                      Toll-Free: 1800-FARM-FRESH
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Raise Ticket Form */}
            {activeTab === 'ticket' && (
              <div>
                {ticketSuccess ? (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: '#dcfce7',
                        color: '#15803d',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem'
                      }}
                    >
                      <CheckCircle2 size={32} />
                    </div>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
                      Ticket #{ticketSuccess.ticketId} Created!
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                      We have logged your request. A support specialist has been assigned and an automated reply has been sent.
                    </p>
                    <button
                      onClick={() => {
                        setTicketSuccess(null);
                        setActiveTab('chat');
                      }}
                      className="btn btn-primary btn-sm"
                    >
                      View Conversation
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Your Name *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="form-input"
                        placeholder="John Doe"
                        style={{ padding: '0.55rem 0.75rem', fontSize: '0.875rem' }}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Email Address *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="form-input"
                        placeholder="john@example.com"
                        style={{ padding: '0.55rem 0.75rem', fontSize: '0.875rem' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="form-select"
                          style={{ padding: '0.55rem 0.75rem', fontSize: '0.85rem' }}
                        >
                          <option value="Order Issue">Order Issue</option>
                          <option value="Delivery Tracking">Delivery Tracking</option>
                          <option value="Freshness & Quality">Produce Quality</option>
                          <option value="Billing & Refund">Billing / Invoice</option>
                          <option value="Farmer Question">Farmer Question</option>
                          <option value="General Help">General Help</option>
                        </select>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Order ID (optional)</label>
                        <input
                          type="text"
                          value={orderId}
                          onChange={(e) => setOrderId(e.target.value)}
                          className="form-input"
                          placeholder="e.g. 660f..."
                          style={{ padding: '0.55rem 0.75rem', fontSize: '0.85rem' }}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Subject *</label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="form-input"
                        placeholder="Summary of your question or issue"
                        style={{ padding: '0.55rem 0.75rem', fontSize: '0.875rem' }}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Message Details *</label>
                      <textarea
                        required
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="form-textarea"
                        placeholder="Please describe how we can assist you..."
                        style={{ padding: '0.55rem 0.75rem', fontSize: '0.875rem', minHeight: '75px' }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary"
                      style={{ padding: '0.75rem', marginTop: '4px' }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Support Ticket'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 3: My Tickets & Chat */}
            {activeTab === 'chat' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {myTickets.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    <MessageSquare size={36} color="var(--text-muted)" style={{ margin: '0 auto 10px' }} />
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>No Tickets Found</h4>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                      You haven't submitted any inquiries yet.
                    </p>
                    <button onClick={() => setActiveTab('ticket')} className="btn btn-primary btn-sm">
                      Create a Support Ticket
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
                    {/* Ticket Selector dropdown if multiple */}
                    {myTickets.length > 1 && (
                      <select
                        value={selectedTicket?.ticketId || ''}
                        onChange={(e) => {
                          const t = myTickets.find((item) => item.ticketId === e.target.value);
                          setSelectedTicket(t);
                        }}
                        className="form-select"
                        style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      >
                        {myTickets.map((t) => (
                          <option key={t.ticketId} value={t.ticketId}>
                            #{t.ticketId} - {t.subject} ({t.status})
                          </option>
                        ))}
                      </select>
                    )}

                    {selectedTicket && (
                      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                        {/* Ticket Meta */}
                        <div
                          style={{
                            padding: '8px 12px',
                            borderRadius: '10px',
                            background: 'var(--bg-card-subtle)',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '10px'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                              #{selectedTicket.ticketId}: {selectedTicket.subject}
                            </div>
                            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                              Category: {selectedTicket.category}
                            </span>
                          </div>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              background: selectedTicket.status === 'Resolved' ? '#dcfce7' : '#fef3c7',
                              color: selectedTicket.status === 'Resolved' ? '#15803d' : '#b45309'
                            }}
                          >
                            {selectedTicket.status}
                          </span>
                        </div>

                        {/* Chat Messages */}
                        <div
                          style={{
                            flex: 1,
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            padding: '6px 2px',
                            marginBottom: '10px'
                          }}
                        >
                          {selectedTicket.replies?.map((reply, i) => {
                            const isUser = reply.role === 'user';
                            return (
                              <div
                                key={i}
                                style={{
                                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                                  maxWidth: '85%',
                                  padding: '8px 12px',
                                  borderRadius: '14px',
                                  background: isUser ? '#16a34a' : 'var(--bg-card-subtle)',
                                  color: isUser ? 'white' : 'var(--text-main)',
                                  border: isUser ? 'none' : '1px solid var(--border-subtle)',
                                  fontSize: '0.825rem',
                                  lineHeight: 1.4
                                }}
                              >
                                <div style={{ fontSize: '0.7rem', fontWeight: 700, marginBottom: '2px', opacity: 0.85 }}>
                                  {reply.sender} · {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <div>{reply.message}</div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Reply Form */}
                        <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            placeholder="Type your message..."
                            value={chatReply}
                            onChange={(e) => setChatReply(e.target.value)}
                            className="form-input"
                            style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                          />
                          <button
                            type="submit"
                            disabled={sendingReply || !chatReply.trim()}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '0 12px' }}
                          >
                            <Send size={15} />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

