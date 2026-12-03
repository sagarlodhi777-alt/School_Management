import { Users } from 'lucide-react';
import PanelForgotPasswordForm from '../../Components/Auth/PanelForgotPasswordForm';
import { PANELS } from '../../config/panels';

export default function ParentForgotPassword({ status }) {
    return <PanelForgotPasswordForm panel={PANELS.parent} icon={Users} status={status} />;
}
