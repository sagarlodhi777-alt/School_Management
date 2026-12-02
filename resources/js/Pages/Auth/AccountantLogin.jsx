import { Landmark } from 'lucide-react';
import PanelLoginForm from '../../Components/Auth/PanelLoginForm';
import { PANELS } from '../../config/panels';

export default function AccountantLogin() {
    return <PanelLoginForm panel={PANELS.accountant} icon={Landmark} layout="centered" />;
}

