import styled from "styled-components";
import DashboardBox from "./DashboardBox";
import Heading from "../../ui/Heading";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDarkMode } from "../../context/DarkModeContext";
import {
  eachDayOfInterval,
  format,
  isSameDay,
  subDays,
  isValid,
} from "date-fns";

const StyledSalesChart = styled(DashboardBox)`
  grid-column: 1 / -1;

  /* Hack to change grid line colors */
  & .recharts-cartesian-grid-horizontal line,
  & .recharts-cartesian-grid-vertical line {
    stroke: var(--color-grey-300);
  }
`;

function SalesChart({ bookings = [], numDays = 7 }) {
  const { isDarkMode } = useDarkMode();

  // 保护 numDays，保证至少 1 天
  const safeNumDays = Math.max(1, Number(numDays) || 7);

  const allDates = eachDayOfInterval({
    start: subDays(new Date(), safeNumDays - 1),
    end: new Date(),
  });

  // 如果 allDates 为空，直接返回占位，避免 format(undefined)
  if (!allDates || allDates.length === 0) return null;

  // 只保留有有效 created_at 的 bookings
  const bookingsWithValidDate = (bookings || []).filter((b) => {
    const d = b?.created_at ? new Date(b.created_at) : null;
    return d && isValid(d);
  });

  // debug: 打印用于绘图的数据，方便排查
  // eslint-disable-next-line no-console
  console.log(
    "SalesChart bookingsWithValidDate:",
    bookingsWithValidDate.length,
    bookingsWithValidDate
  );

  const data = allDates.map((date) => {
    const totalSales = bookingsWithValidDate
      .filter((booking) => isSameDay(date, new Date(booking.created_at)))
      .reduce((acc, cur) => acc + (Number(cur.totalPrice) || 0), 0);
    const extrasSales = bookingsWithValidDate
      .filter((booking) => isSameDay(date, new Date(booking.created_at)))
      .reduce((acc, cur) => acc + (Number(cur.extrasPrice) || 0), 0);

    return {
      label: format(date, "MMM dd"),
      totalSales,
      extrasSales,
    };
  });

  // debug: 打印最终 data
  // eslint-disable-next-line no-console
  console.log("SalesChart data:", data);

  // 如果所有点都是 0，显示提示（避免出现看不到线的误判）
  const hasNonZero = data.some((d) => d.totalSales > 0 || d.extrasSales > 0);

  const colors = isDarkMode
    ? {
        totalSales: { stroke: "#4f46e5", fill: "#4f46e5" },
        extrasSales: { stroke: "#22c55e", fill: "#22c55e" },
        text: "#e5e7eb",
        background: "#18212f",
      }
    : {
        totalSales: { stroke: "#4f46e5", fill: "#c7d2fe" },
        extrasSales: { stroke: "#16a34a", fill: "#dcfce7" },
        text: "#374151",
        background: "#fff",
      };

  return (
    <StyledSalesChart>
      <Heading as="h2">
        Sales from {format(allDates[0], "MMM dd yyyy")} &mdash;{" "}
        {format(allDates.at(-1), "MMM dd yyyy")}{" "}
      </Heading>

      {!hasNonZero ? (
        <div style={{ padding: "2rem", color: colors.text }}>
          No sales data in the selected period
        </div>
      ) : (
        <ResponsiveContainer height={300} width="100%">
          <AreaChart data={data}>
            <XAxis
              dataKey="label"
              tick={{ fill: colors.text }}
              tickLine={{ stroke: colors.text }}
            />
            <YAxis
              unit="$"
              tick={{ fill: colors.text }}
              tickLine={{ stroke: colors.text }}
            />
            <CartesianGrid strokeDasharray="4" />
            <Tooltip contentStyle={{ backgroundColor: colors.background }} />
            <Area
              dataKey="totalSales"
              type="monotone"
              stroke={colors.totalSales.stroke}
              fill={colors.totalSales.fill}
              strokeWidth={2}
              strokeOpacity={1}
              fillOpacity={0.35}
              name="Total sales"
              unit="$"
              isAnimationActive={false}
              activeDot={{ r: 4 }}
            />
            <Area
              dataKey="extrasSales"
              type="monotone"
              stroke={colors.extrasSales.stroke}
              fill={colors.extrasSales.fill}
              strokeWidth={2}
              strokeOpacity={1}
              fillOpacity={0.35}
              name="Extras sales"
              unit="$"
              isAnimationActive={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </StyledSalesChart>
  );
}

export default SalesChart;
