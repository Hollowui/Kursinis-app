import { ClientSettings } from '../components/ClientSettings.jsx'
import { UserManagement } from '../components/UserManagement.jsx'

export function SettingsPage(props) {
  return (
    <div>
      <h2>Nustatymai</h2>
      <p>Organizacijos periodinių operacijų ir vartotojų valdymas.</p>

      <ClientSettings
        clientName={props.clientName}
        settings={props.settings}
        isAdmin={props.isAdmin}
        changeFrequency={props.changeFrequency}
        saveSettings={props.saveSettings}
      />

      <UserManagement
        isAdmin={props.isAdmin}
        users={props.users}
        form={props.userForm}
        changeForm={props.changeUserForm}
        submitUser={props.submitUser}
        changeUserRole={props.changeUserRole}
        toggleUserActive={props.toggleUserActive}
      />
    </div>
  )
}
