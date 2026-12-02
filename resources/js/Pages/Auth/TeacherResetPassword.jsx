import { BookOpenCheck } from 'lucide-react';
import PanelResetPasswordForm from '../../Components/Auth/PanelResetPasswordForm';
import { PANELS } from '../../config/panels';

export default function TeacherResetPassword({ token, email }) {
    return <PanelResetPasswordForm panel={PANELS.teacher} icon={BookOpenCheck} token={token} initialEmail={email} />;
}

