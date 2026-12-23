export const UserDash = ({ user }) => <h1>Welcome, {user.fname}</h1>;

export const Profile = ({ user }) => (
  <>
    <h1>Profile</h1>
    <p>Name: {user.fname} {user.lname}</p>
    <p>Username: {user.username}</p>
    <p>Email: {user.email}</p>
    <p>Role: {user.role}</p>
  </>
);