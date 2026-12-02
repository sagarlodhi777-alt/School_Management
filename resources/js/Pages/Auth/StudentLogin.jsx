import { GraduationCap } from 'lucide-react';
import PanelLoginForm from '../../Components/Auth/PanelLoginForm';
import { PANELS } from '../../config/panels';

export default function StudentLogin() {
    return <PanelLoginForm panel={PANELS.student} icon={GraduationCap} layout="centered" />;
}

