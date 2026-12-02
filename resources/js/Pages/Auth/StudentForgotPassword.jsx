import { GraduationCap } from 'lucide-react';
import PanelForgotPasswordForm from '../../Components/Auth/PanelForgotPasswordForm';
import { PANELS } from '../../config/panels';

export default function StudentForgotPassword() {
    return <PanelForgotPasswordForm panel={PANELS.student} icon={GraduationCap} />;
}

