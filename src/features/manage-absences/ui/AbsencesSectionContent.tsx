"use client";

import { useMemo, useState } from "react";
import type { Absence } from "@/entities/absences/types";
import CalendarIcon from "@/shared/icons/CalendarIcon";
import { FilterBar } from "@/shared/ui/filter-bar";
import type { FilterOption } from "@/shared/ui/filter-bar";
import Section from "@/widgets/section/ui/Section";
import { getTodayDateString } from "@/shared/utils/date-range";
import CreateAbsence from "./CreateAbsence";
import AbsencesDropdownTable from "./AbsencesDropdownTable";

interface Props {
  allData: Absence[];
  todayData: Absence[];
}

const DATE_FILTER_OPTIONS: FilterOption[] = [
  { label: "전체", value: "all" },
  { label: "오늘", value: "today" },
];

const AbsencesSectionContent = ({ allData, todayData }: Props) => {
  const [selected, setSelected] = useState(DATE_FILTER_OPTIONS[1].value);
  const today = getTodayDateString();
  const upcomingData = useMemo(
    () => allData.filter((absence) => absence.endDate >= today),
    [allData, today],
  );
  const ongoingData = useMemo(
    () =>
      todayData.filter(
        (absence) => absence.startDate <= today && today <= absence.endDate,
      ),
    [todayData, today],
  );

  return (
    <Section
      title="외박자 관리"
      description="장기 외박하는 학생들을 관리하세요!"
      icon={<CalendarIcon size={24} />}
      headerOptions={
        <>
          <div className="lg:hidden">
            <CreateAbsence />
          </div>
          <FilterBar
            options={DATE_FILTER_OPTIONS}
            selected={selected}
            onChange={setSelected}
            variant="segment"
            className="hidden xl:flex"
          />
        </>
      }
      mobileFilter={
        <FilterBar
          options={DATE_FILTER_OPTIONS}
          selected={selected}
          onChange={setSelected}
        />
      }>
      <div className="flex-1 min-h-0 overflow-y-auto px-2 xl:px-10">
        <AbsencesDropdownTable
          data={selected === "all" ? upcomingData : ongoingData}
          allData={upcomingData}
        />
      </div>
    </Section>
  );
};

export default AbsencesSectionContent;
