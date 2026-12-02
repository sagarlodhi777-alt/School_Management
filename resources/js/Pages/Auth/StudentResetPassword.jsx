import { GraduationCap } from 'lucide-react';
import PanelResetPasswordForm from '../../Components/Auth/PanelResetPasswordForm';
import { PANELS } from '../../config/panels';

export default function StudentResetPassword({ token, email }) {
    return <PanelResetPasswordForm panel={PANELS.student} icon={GraduationCap} token={token} initialEmail={email} />;
}

