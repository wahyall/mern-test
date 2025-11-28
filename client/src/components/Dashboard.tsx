import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { emailAPI, authAPI, ScheduledEmail } from '../services/api';
import EmailModal from './EmailModal';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

const Dashboard = () => {
  const [emails, setEmails] = useState<ScheduledEmail[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<ScheduledEmail | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    try {
      const data = await emailAPI.getAll();
      setEmails(data);
    } catch (error) {
      console.error('Error fetching emails:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const sessionIndex = localStorage.getItem('sessionIndex');
      if (sessionIndex) {
        await authAPI.logout(parseInt(sessionIndex));
      }
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('sessionIndex');
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleDateClick = (info: any) => {
    setSelectedEmail({
      email: '',
      date: info.dateStr,
      description: '',
    });
    setShowModal(true);
  };

  const handleEventClick = (info: any) => {
    const email = emails.find((e) => e._id === info.event.id);
    if (email) {
      setSelectedEmail(email);
      setShowModal(true);
    }
  };

  const handleSaveEmail = async (email: ScheduledEmail) => {
    try {
      if (email._id) {
        await emailAPI.update(email._id, email);
      } else {
        await emailAPI.create(email);
      }
      await fetchEmails();
      setShowModal(false);
      setSelectedEmail(null);
    } catch (error) {
      console.error('Error saving email:', error);
      alert('Failed to save email');
    }
  };

  const handleDeleteEmail = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this email?')) {
      try {
        await emailAPI.delete(id);
        await fetchEmails();
        setShowModal(false);
        setSelectedEmail(null);
      } catch (error) {
        console.error('Error deleting email:', error);
        alert('Failed to delete email');
      }
    }
  };

  const handleSendEmail = async (id: string) => {
    if (window.confirm('Are you sure you want to send this email?')) {
      try {
        await emailAPI.send(id);
        await fetchEmails();
        alert('Email sent successfully!');
      } catch (error: any) {
        console.error('Error sending email:', error);
        alert(error.response?.data?.message || 'Failed to send email');
      }
    }
  };

  const calendarEvents = emails.map((email) => ({
    id: email._id,
    title: email.email,
    date: email.date,
    backgroundColor: email.status === 'sent' ? '#4caf50' : email.status === 'failed' ? '#f44336' : '#2196f3',
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Email Scheduler</h1>
            <p className="text-muted-foreground mt-1">Manage and schedule your emails</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => {
              setSelectedEmail({ email: '', date: new Date().toISOString().split('T')[0], description: '' });
              setShowModal(true);
            }}>
              Create Email
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Calendar View</CardTitle>
            <CardDescription>Click on a date to schedule a new email</CardDescription>
          </CardHeader>
          <CardContent>
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              events={calendarEvents}
              dateClick={handleDateClick}
              eventClick={handleEventClick}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,dayGridWeek',
              }}
              height="auto"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Scheduled Emails</CardTitle>
            <CardDescription>
              {emails.length === 0 ? 'No scheduled emails yet' : `${emails.length} scheduled email(s)`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {emails.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No scheduled emails yet. Click on a date or the Create Email button to add one.
              </p>
            ) : (
              <div className="space-y-3">
                {emails.map((email) => (
                  <div key={email._id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors">
                    <div className="space-y-1">
                      <p className="font-medium">{email.email}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span>{new Date(email.date).toLocaleDateString()}</span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          email.status === 'sent' ? 'bg-green-100 text-green-800' :
                          email.status === 'failed' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {email.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {email.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleSendEmail(email._id!)}
                        >
                          Send
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedEmail(email);
                          setShowModal(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteEmail(email._id!)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {showModal && selectedEmail && (
          <EmailModal
            email={selectedEmail}
            onSave={handleSaveEmail}
            onClose={() => {
              setShowModal(false);
              setSelectedEmail(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
