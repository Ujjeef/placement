import React from "react";
import Chat from "../../components/common/Chat";
import DashboardLayout from "../../components/common/DashboardLayout";

const ChatPage = () => {
  return (
    <DashboardLayout title="Academic Assistant">
      <Chat />
    </DashboardLayout>
  );
};

export default ChatPage;