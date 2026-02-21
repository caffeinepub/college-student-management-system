import { useMemo } from 'react';
import type { AttendanceRecord } from '../backend';
import { AttendanceStatus } from '../backend';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, XCircle, Clock, TrendingUp } from 'lucide-react';

interface AttendanceStatisticsProps {
  records: AttendanceRecord[];
}

export default function AttendanceStatistics({ records }: AttendanceStatisticsProps) {
  const stats = useMemo(() => {
    const total = records.length;
    const present = records.filter((r) => r.status === AttendanceStatus.present).length;
    const late = records.filter((r) => r.status === AttendanceStatus.late).length;
    const absent = records.filter((r) => r.status === AttendanceStatus.absent).length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, present, late, absent, percentage };
  }, [records]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            Present
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.present}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-600" />
            Late
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{stats.late}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600" />
            Absent
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-terracotta" />
            Attendance %
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-terracotta mb-2">{stats.percentage}%</div>
          <Progress value={stats.percentage} className="h-2" />
        </CardContent>
      </Card>
    </div>
  );
}
