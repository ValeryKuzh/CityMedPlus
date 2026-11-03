export interface IDoctorSummary {
    id: string;
    surname: string;
    name: string;
    patronymic: string;
    position: string;
    photoUrl?: string;
}

export interface IDoctorDetails extends IDoctorSummary {
    qualification: string;
    experienceyears: number;
    description: string;
    specialties: ISpecialty[]
}

export interface ISpecialty{
    id: number;
    name: string;
}

