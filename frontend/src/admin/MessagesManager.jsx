import { useEffect, useState } from "react";
import api from "../api/axios";
import echo from "../echo";
import AdminConfirmDialog from "../components/AdminConfirmDialog";
import { AdminLoading } from "../components/AdminLoading";
import AdminPageHeading from "../components/AdminPageHeading";
import { Badge, Button, Card } from "../components/ui";

function MessagesManager() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);


   // ================= REQUEST NOTIFICATION PERMISSION =================
  useEffect(() => {
  if ("Notification" in window && Notification.permission !== "granted") {
    Notification.requestPermission();
  }
}, []);

  // ================= FETCH MESSAGES =================
  const fetchMessages = async () => {
    try {
      const res = await api.get("/api/messages");
      setMessages(res.data);
    } catch (err) {
      console.log("Error loading messages:", err);
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {

  const loadMessages = async () => {
    try {
      const res = await api.get("/api/messages");
      setMessages(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };


  // REAL-TIME NEW MESSAGE LISTENER
  const channel = echo.private("admin.messages");
  const handleNewMessage = (event) => {
      setMessages((previousMessages) => [
        event.message,
        ...previousMessages.filter((message) => message.id !== event.message.id),
      ]);


      // browser notification
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("New Message Received", {
          body: `${event.message.name}: ${event.message.title}`
        });
      }
  };
  void loadMessages();
  channel.listen(".new-message", handleNewMessage);


  return () => {
    channel.stopListening(".new-message", handleNewMessage);
  };


}, []);

  // ================= DELETE MESSAGE =================
  const deleteMessage = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/api/messages/${id}`);
      setPendingDeleteId(null);
      fetchMessages();
    } catch (err) {
      console.log(err);
    } finally {
      setDeleting(false);
    }
  };

  // ================= UPDATE STATUS =================
  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/messages/${id}`, { status });
      fetchMessages();
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) {
    return <AdminLoading label="Loading messages" />;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">

      <AdminPageHeading title="Messages" description="Review contact messages and update their status." />

      {messages.length === 0 && (
        <Card className="text-small text-text-secondary">No messages have been received yet.</Card>
      )}

      {/* LIST */}
      <div className="grid md:grid-cols-2 gap-4">

        {messages.map((msg) => (
          <Card
            key={msg.id}
            interactive
            className="admin-spotlight"
          >
            <h2 className="font-bold text-lg">
              {msg.title}
            </h2>

            <p className="text-small text-text-secondary">
              From: {msg.name} ({msg.email})
            </p>

            <p className="mt-2 whitespace-pre-wrap text-small text-text-secondary">
              {msg.message}
            </p>

            <p className="mt-2 text-sm">
              Status:{" "}
              <Badge variant={msg.status === "Unread" ? "accent" : "neutral"}>
                {msg.status}
              </Badge>
            </p>

            {/* ACTIONS */}
            <div className="flex gap-2 mt-4">

              <Button
                onClick={() => setSelectedMessage(msg)}
                variant="secondary"
                size="sm"
              >
                View
              </Button>

              <Button
                onClick={() => updateStatus(msg.id, "Read")}
                variant="ghost"
                size="sm"
              >
                Mark Read
              </Button>

              <Button
                onClick={() => updateStatus(msg.id, "Replied")}
                variant="ghost"
                size="sm"
              >
                Replied
              </Button>

              <Button
                onClick={() => setPendingDeleteId(msg.id)}
                variant="ghost"
                size="sm"
              >
                Delete
              </Button>

            </div>
            </Card>
        ))}
      </div>

      {/* MODAL / DETAIL VIEW */}
      {selectedMessage && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-background-base/90 p-4 backdrop-blur-sm">

          <Card className="max-h-[80vh] w-full max-w-lg overflow-y-auto">

            <h2 className="text-xl font-bold mb-2">
              {selectedMessage.title}
            </h2>

            <p className="mb-2 text-small text-text-secondary">
              {selectedMessage.name} ({selectedMessage.email})
            </p>

            <p className="mb-4 whitespace-pre-wrap text-small text-text-secondary">
              {selectedMessage.message}
            </p>

            <Button
              onClick={() => setSelectedMessage(null)}
              variant="secondary"
            >
              Close
            </Button>

          </Card>

        </div>
      )}

      <AdminConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete message?"
        description="This message will be permanently removed."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => deleteMessage(pendingDeleteId)}
        loading={deleting}
      />
    </div>
  );
}

export default MessagesManager;