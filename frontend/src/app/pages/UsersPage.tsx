import React from 'react';
import { UsersList } from '@components/dashboard/UsersList';

export const UsersPage: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-7xl mx-auto">
        <UsersList />
      </div>
    </div>
  );
};
