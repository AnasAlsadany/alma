export interface CashbackAchievementLineVM {
  service: string;
  applicableRule: string;
  excludedRule: string;
  status: string;
}

export interface CashbackAchievementVM {
  pageTitle: string;
  breadcrumbLabel: string;
  corporateName: string;
  achievedDate: string;
  totalAchievedAmount: string;
  tierLevel: string;
  cashbackEarned: string;
  status: string;
  lines: CashbackAchievementLineVM[];
}
